import SwiftUI
import FirebaseCore
import FirebaseAuth
import FirebaseDatabase
import GoogleSignIn

@MainActor
final class Remote: ObservableObject {
  @Published var signedIn = false
  @Published var room: Room?
  @Published var live = false
  @Published var message = ""
  @Published var pending: String?
  @Published var notes = ""
  @Published var labels: [String] = []
  @Published var tool = 0
  var simulationTap: ((CGPoint) -> Void)?
  @Published var mark: Annotation?
  private var strokes: [Int: [[Point]]] = [:]
  private var annotationTask: Task<Void, Never>?
  private var queued: Annotation?
  private var pulse = Pulse()
  private var sentAt = Date.distantPast
  private lazy var database = Database.database(url: "https://slides-35d62-default-rtdb.asia-southeast1.firebasedatabase.app")
  private lazy var reference = database.reference(withPath: "slideRooms/464f25357d6c0340eca766a44c6824ce")
  private var online = false
  private var observation = UUID()
  let configured: Bool

  init() {
    guard let path = Bundle.main.path(forResource: "GoogleService-Info", ofType: "plist"),
          let options = FirebaseOptions(contentsOfFile: path),
          options.projectID == "slides-35d62", options.bundleID == Bundle.main.bundleIdentifier,
          let client = options.clientID,
          let types = Bundle.main.object(forInfoDictionaryKey: "CFBundleURLTypes") as? [[String: Any]],
          (types.first?["CFBundleURLSchemes"] as? [String])?.contains(client.split(separator: ".").reversed().joined(separator: ".")) == true else {
      configured = false
      message = "Kiểm tra GoogleService-Info.plist và Local.xcconfig theo ios/README.md."
      return
    }
    configured = true
    FirebaseApp.configure(options: options)
    GIDSignIn.sharedInstance.configuration = GIDConfiguration(clientID: client)
    signedIn = Auth.auth().currentUser != nil
  }

  func login() async {
    guard configured, let scene = UIApplication.shared.connectedScenes
      .compactMap({ $0 as? UIWindowScene }).first(where: { $0.activationState == .foregroundActive }),
      let controller = scene.keyWindow?.rootViewController else { return }
    do {
      let google = try await GIDSignIn.sharedInstance.signIn(withPresenting: controller).user
      guard let token = google.idToken?.tokenString else { throw URLError(.userAuthenticationRequired) }
      let credential = GoogleAuthProvider.credential(withIDToken: token, accessToken: google.accessToken.tokenString)
      _ = try await Auth.auth().signIn(with: credential)
      signedIn = true
      message = ""
    } catch { message = "Đăng nhập chưa hoàn tất. Kiểm tra tài khoản và cấu hình Google." }
  }

  func logout() {
    do { try Auth.auth().signOut() } catch { message = "Không thể đăng xuất."; return }
    GIDSignIn.sharedInstance.signOut()
    observation = UUID()
    signedIn = false
    reset()
    message = ""
  }

  func reset() {
    annotationTask?.cancel()
    annotationTask = nil
    queued = nil
    mark = nil
    strokes.removeAll()
    room = nil
    pending = nil
    labels = []
    notes = ""
    pulse = Pulse()
    live = false
    tool = 0
  }

  private func write<T: Encodable>(_ path: String, _ value: T, session: String) async throws {
    try Task.checkCancellation()
    guard online, live, signedIn, session == room?.sessionId else { throw CancellationError() }
    let object = try JSONSerialization.jsonObject(with: JSONEncoder().encode(value), options: .fragmentsAllowed)
    try await reference.child(path).setValue(object)
  }

  func reconnect() {
    observation = UUID()
    reset()
    message = "Đang kết nối lại với Firebase…"
    database.goOffline()
    database.goOnline()
  }

  private func receive(_ snapshot: DataSnapshot) {
    let value: Room
    do {
      guard let current = try Room.decodeSnapshot(snapshot.value, now: Date().timeIntervalSince1970 * 1000) else {
        reset()
        message = "Chưa có phiên đang mở. Hãy mở trang slide và đăng nhập trên máy tính."
        return
      }
      value = current
    } catch {
      reset()
      message = "Không đọc được dữ liệu phiên. Hãy tải lại trang slide trên máy tính."
      return
    }
    if room?.sessionId != value.sessionId { reset() }
    if room?.state.slide != value.state.slide {
      mark = nil
      queued = nil
      if let a = value.annotation, a.slide == value.state.slide {
        strokes[a.slide] = try? JSONDecoder().decode([[Point]].self, from: Data(a.ink.utf8))
      }
      if let ink = strokes[value.state.slide] {
        mark = makeMark(value.state.slide, ink, nil)
      }
    }
    room = value
    let now = ProcessInfo.processInfo.systemUptime
    pulse.receive(value, now: now)
    live = online && pulse.live(at: now)
    if pending == value.state.commandID || Date().timeIntervalSince(sentAt) > 8 { pending = nil }
    message = live ? "" : "Đang chờ tín hiệu từ máy tính…"
  }

  func observe() async {
    let id = UUID()
    observation = id
    online = false
    live = false
    message = "Đang kết nối với Firebase…"
    let connection = database.reference(withPath: ".info/connected")
    let connectionHandle = connection.observe(.value) { [weak self] snapshot in
      guard let self, observation == id else { return }
      online = snapshot.value as? Bool == true
      if online {
        message = "Đang nhận dữ liệu từ máy tính…"
      } else {
        live = false
        pulse = Pulse()
        message = "Đang kết nối với Firebase. Hãy kiểm tra mạng nếu chờ lâu."
      }
    }
    defer {
      connection.removeObserver(withHandle: connectionHandle)
      if observation == id { observation = UUID(); live = false }
    }
    while signedIn && !Task.isCancelled && observation == id {
      var denied = false
      var received = false
      let started = ProcessInfo.processInfo.systemUptime
      let handle = reference.observe(.value, with: { [weak self] snapshot in
        guard let self, observation == id, signedIn else { return }
        received = true
        receive(snapshot)
      }, withCancel: { [weak self] _ in
        guard let self, observation == id else { return }
        denied = true
        reset()
        message = "Kiểm tra tài khoản Google hoặc mở lại phiên trên máy tính."
      })
      // Local timeout only. Firebase delivers room changes through the observer.
      while !denied && !Task.isCancelled && signedIn && observation == id {
        try? await Task.sleep(for: .seconds(1))
        guard observation == id, !Task.isCancelled else { break }
        if !received && !denied && ProcessInfo.processInfo.systemUptime - started >= 12 {
          message = online ? "Firebase chưa trả dữ liệu phiên. Đang kết nối lại…" : "Chưa kết nối được Firebase. Kiểm tra mạng trên iPhone."
          database.goOffline()
          database.goOnline()
          break
        }
        if live && !pulse.live(at: ProcessInfo.processInfo.systemUptime) {
          live = false
          message = "Đang chờ tín hiệu từ máy tính…"
        }
        if Date().timeIntervalSince(sentAt) > 8 { pending = nil }
      }
      reference.removeObserver(withHandle: handle)
      if denied { try? await Task.sleep(for: .seconds(5)) }
    }
  }

  func send(_ prefix: String, target: Int? = nil) {
    guard live, pending == nil, let room, let cmd = room.command(prefix, target: target) else { return }
    pending = cmd.id
    sentAt = Date()
    Task {
      do {
        try await write("command", cmd, session: room.sessionId)
      } catch {
        if pending == cmd.id { pending = nil; message = "Không gửi được lệnh." }
      }
    }
  }

  func background(_ color: String) {
    guard let room, live else { return }
    Task {
      do { try await write("background", color, session: room.sessionId) }
      catch { message = "Không đổi được nền." }
    }
  }

  private func makeMark(_ slide: Int, _ lines: [[Point]], _ laser: Point?) -> Annotation? {
    guard let data = try? JSONEncoder().encode(lines), data.count <= 300000 else { return nil }
    return Annotation(slide: slide, laser: laser != nil, x: laser?.x ?? 0, y: laser?.y ?? 0,
                      ink: String(decoding: data, as: UTF8.self), at: Date().timeIntervalSince1970 * 1000)
  }

  func draw(_ point: Point?, start: Bool = false, clear: Bool = false) {
    guard live, let room else { return }
    let slide = room.state.slide
    if clear { strokes[slide] = [] }
    if let point, tool == 2 {
      if start { strokes[slide, default: []].append([]) }
      guard let lines = strokes[slide], !lines.isEmpty, lines.reduce(0, { $0 + $1.count }) < 4000 else { return }
      strokes[slide]?[lines.count - 1].append(point)
    }
    mark = makeMark(slide, strokes[slide] ?? [], tool == 1 ? point : nil)
    queued = mark
    guard annotationTask == nil else { return }
    annotationTask = Task {
      while let next = queued, !Task.isCancelled {
        queued = nil
        if self.room?.state.slide == next.slide {
          do { try await write("annotation", next, session: room.sessionId) }
          catch { if !Task.isCancelled { message = "Không gửi được nét vẽ." } }
        }
        try? await Task.sleep(nanoseconds: 80_000_000)
      }
      if !Task.isCancelled { annotationTask = nil }
    }
  }
}
