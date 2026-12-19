import SwiftUI
import FirebaseCore
import FirebaseAuth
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
  private let endpoint = "https://slides-35d62-default-rtdb.asia-southeast1.firebasedatabase.app/slideRooms/464f25357d6c0340eca766a44c6824ce"
  private let network = URLSession(configuration: .ephemeral)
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

  private func request(_ path: String = "", body: Data? = nil, session: String? = nil) async throws -> Data {
    guard let user = Auth.auth().currentUser else { throw URLError(.userAuthenticationRequired) }
    let token = try await user.getIDToken()
    try Task.checkCancellation()
    if let session, session != room?.sessionId || !live { throw CancellationError() }
    var url = URLComponents(string: endpoint + path + ".json")!
    url.queryItems = [URLQueryItem(name: "auth", value: token)]
    var req = URLRequest(url: url.url!, cachePolicy: .reloadIgnoringLocalCacheData, timeoutInterval: 6)
    if let body {
      req.httpMethod = "PUT"
      req.httpBody = body
      req.setValue("application/json", forHTTPHeaderField: "Content-Type")
    }
    let (data, response) = try await network.data(for: req)
    guard let http = response as? HTTPURLResponse, http.statusCode == 200 else {
      throw URLError(.userAuthenticationRequired)
    }
    return data
  }

  func observe() async {
    while signedIn && !Task.isCancelled {
      do {
        let data = try await request()
        try Task.checkCancellation()
        guard signedIn else { return }
        if let value = try JSONDecoder().decode(Room?.self, from: data),
           value.expiresAt > Date().timeIntervalSince1970 * 1000 {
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
          live = pulse.live(at: now)
          if pending == value.state.commandID || Date().timeIntervalSince(sentAt) > 8 { pending = nil }
          message = live ? "" : "Đang chờ tín hiệu từ máy tính…"
        } else {
          reset()
          message = "Hãy mở bài trình chiếu trên máy tính."
        }
      } catch {
        if Task.isCancelled || !signedIn { return }
        live = false
        if (error as? URLError)?.code == .userAuthenticationRequired {
          reset()
          message = "Kiểm tra tài khoản Google hoặc mở lại phiên trên máy tính."
        } else { message = "Mất kết nối. Đang thử lại…" }
      }
      try? await Task.sleep(nanoseconds: 800_000_000)
    }
  }

  func send(_ prefix: String, target: Int? = nil) {
    guard live, pending == nil, let room, let cmd = room.command(prefix, target: target) else { return }
    pending = cmd.id
    sentAt = Date()
    Task {
      do {
        _ = try await request("/command", body: JSONEncoder().encode(cmd), session: room.sessionId)
      } catch {
        if pending == cmd.id { pending = nil; message = "Không gửi được lệnh." }
      }
    }
  }

  func background(_ color: String) {
    guard let room, live else { return }
    Task {
      do { _ = try await request("/background", body: JSONEncoder().encode(color), session: room.sessionId) }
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
          do { _ = try await request("/annotation", body: JSONEncoder().encode(next), session: room.sessionId) }
          catch { if !Task.isCancelled { message = "Không gửi được nét vẽ." } }
        }
        try? await Task.sleep(nanoseconds: 80_000_000)
      }
      if !Task.isCancelled { annotationTask = nil }
    }
  }
}
