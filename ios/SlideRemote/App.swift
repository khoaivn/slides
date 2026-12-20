import MediaPlayer
import AVFAudio
import SwiftUI
import GoogleSignIn

@main
struct SlideRemoteApp: App {
  @StateObject private var remote = Remote()

  var body: some Scene {
    WindowGroup {
      Controller(remote: remote)
        .tint(.teal)
        .onOpenURL { _ = GIDSignIn.sharedInstance.handle($0) }
        .onChange(of: remote.live) { _, live in UIApplication.shared.isIdleTimerDisabled = live }
    }
  }
}

struct Controller: View {
  @ObservedObject var remote: Remote
  @Environment(\.scenePhase) private var phase
  @AppStorage("volumeNavigation") private var volumeNavigation = false
  @StateObject private var volume = VolumeNavigation()
  @State private var revision = 0
  @State private var volumeFailed = false
  @State private var drawing = false
  @State private var manualRotation = false
  @State private var notesVisible: Bool?

  var body: some View {
    GeometryReader { geometry in
      let size = geometry.size
      let landscape = size.width > size.height
      content(compact: landscape != manualRotation)
        .frame(width: manualRotation ? size.height : size.width,
               height: manualRotation ? size.width : size.height)
        .rotationEffect(.degrees(manualRotation ? (landscape ? -90 : 90) : 0))
        .position(x: size.width / 2, y: size.height / 2)
        .onChange(of: landscape) { manualRotation = false }
    }
  }

  private func content(compact: Bool) -> some View {
    let showNotes = notesVisible ?? !compact
    return VStack(spacing: compact ? 4 : 10) {
      HStack {
        Circle().fill(remote.live ? Color.teal : Color.orange).frame(width: 9, height: 9)
        Text(remote.room?.presentation.uppercased() ?? "Slide Remote").font(.headline)
          .lineLimit(1).minimumScaleFactor(0.65)
        Spacer(minLength: 0)
        if let room = remote.room {
          if compact { slidePicker(room) }
          Button {
            notesVisible = !showNotes
          } label: {
            Image(systemName: showNotes ? "note.text" : "note")
              .frame(width: 40, height: 44)
          }.accessibilityLabel(showNotes ? "Ẩn ghi chú" : "Hiện ghi chú")
          Button {
            manualRotation.toggle()
          } label: {
            Image(systemName: "rotate.right").frame(width: 40, height: 44)
          }.accessibilityLabel(compact ? "Xoay dọc" : "Xoay ngang")
        }
        if remote.signedIn {
          Menu {
            Toggle("Chuyển slide bằng âm lượng", systemImage: "speaker.wave.2", isOn: $volumeNavigation)
            Button("Tải lại", systemImage: "arrow.clockwise") { reconnect() }
            Menu("Màu nền") {
              Button("Trắng") { remote.background("#ffffff") }
              Button("Xám xanh") { remote.background("#f5f7fa") }
              Button("Kem") { remote.background("#fbfaf6") }
              Button("Xanh nhạt") { remote.background("#eef5f1") }
            }.disabled(!remote.live)
            Button("Đăng xuất", systemImage: "rectangle.portrait.and.arrow.right", role: .destructive) {
              remote.logout()
            }
          } label: { Image(systemName: "ellipsis.circle").font(.title2) }
        }
      }
      if !remote.message.isEmpty && (!remote.signedIn || remote.room != nil) {
        Text(remote.message).font(.callout).foregroundStyle(.secondary)
      }
      if !remote.signedIn {
        Spacer()
        Image(systemName: "rectangle.on.rectangle").font(.system(size: 54)).foregroundStyle(.teal)
        Text("Điều khiển bài trình chiếu").font(.title2.weight(.medium))
        Button("Đăng nhập bằng Google") { Task { await remote.login() } }
          .buttonStyle(.borderedProminent).controlSize(.large).disabled(!remote.configured)
        Spacer()
      } else if let room = remote.room {
        let layout = compact ? AnyLayout(HStackLayout(spacing: 10)) : AnyLayout(VStackLayout(spacing: 10))
        layout {
          if compact {
            sidebar.frame(width: 88)
          }
          if let url = room.preview {
            Color.white.aspectRatio(16/9, contentMode: .fit)
              .overlay {
                Preview(remote: remote, url: url).id("\(room.sessionId)-\(revision)")
              }
              .overlay {
                GeometryReader { geometry in
                  Color.clear.contentShape(Rectangle()).gesture(gesture(geometry.size))
                }
              }
              .clipShape(RoundedRectangle(cornerRadius: 8))
              .shadow(color: .black.opacity(0.12), radius: 5)
          } else { Text("Chưa hỗ trợ xem trước bài này.") }
          if !compact { tools(vertical: false) }
          if showNotes {
            VStack(alignment: .leading, spacing: 6) {
              Text("Ghi chú").font(.headline)
              ScrollView {
                Text(remote.notes.isEmpty ? "Không có ghi chú" : remote.notes)
                  .frame(maxWidth: .infinity, alignment: .leading)
              }.id(room.state.slide)
            }
            .frame(maxWidth: compact ? 200 : .infinity, maxHeight: .infinity)
          }
        }.frame(maxWidth: .infinity, maxHeight: .infinity)
        if !compact {
          HStack(spacing: 10) {
            navigationButton(next: false)
            slidePicker(room)
            navigationButton(next: true)
          }
        }
      } else {
        Spacer()
        Image(systemName: "rectangle.on.rectangle").font(.largeTitle).foregroundStyle(.teal)
        Text(remote.message.isEmpty ? "Đang kết nối với Firebase…" : remote.message)
          .multilineTextAlignment(.center)
        Button("Kết nối lại") { reconnect() }.buttonStyle(.borderedProminent)
        Spacer()
      }
    }.padding(.horizontal).padding(.vertical, compact ? 4 : 12)
    .background {
      if volumeNavigation && remote.live && phase == .active {
        VolumeControl(navigation: volume)
          .frame(width: 120, height: 32)
          .opacity(0.01)
          .allowsHitTesting(false)
          .accessibilityHidden(true)
      }
    }
    .onChange(of: volumeNavigation && remote.live && phase == .active, initial: true) { _, enabled in
      volume.stop()
      guard enabled else { return }
      do {
        try volume.start(remote)
      } catch {
        volumeNavigation = false
        volumeFailed = true
      }
    }
    .onDisappear { volume.stop() }
    .alert("Không thể bật điều khiển bằng âm lượng", isPresented: $volumeFailed) {
      Button("Đóng", role: .cancel) {}
    }
    .task(id: remote.signedIn && phase == .active ? revision : nil) {
      guard remote.signedIn, phase == .active, !Task.isCancelled else { return }
      await remote.observe()
    }
    .onChange(of: phase) { _, value in
      if value == .background { remote.reset() }
    }
  }

  private func reconnect() {
    remote.reconnect()
    revision += 1
  }

  private func slidePicker(_ room: Room) -> some View {
    Menu {
      ForEach(0..<room.total, id: \.self) { i in
        Button("\(i + 1)  " + (remote.labels.indices.contains(i) ? remote.labels[i] : "")) {
          remote.send("", target: i)
        }
      }
    } label: {
      Text("\(room.state.slide + 1) / \(room.total)").monospacedDigit().frame(minWidth: 90)
    }.disabled(!remote.live || remote.pending != nil)
  }

  private var sidebar: some View {
    VStack(spacing: 4) {
      ViewThatFits(in: .vertical) {
        tools(vertical: true).fixedSize(horizontal: false, vertical: true)
        LazyVGrid(columns: Array(repeating: GridItem(.flexible(), spacing: 0), count: 2), spacing: 0) {
          toolButtons
        }.fixedSize(horizontal: false, vertical: true).disabled(!remote.live)
        ScrollView { tools(vertical: true) }
      }
      navigationButton(next: false)
      navigationButton(next: true)
    }
  }

  private func tools(vertical: Bool) -> some View {
    let layout = vertical ? AnyLayout(VStackLayout(spacing: 0)) : AnyLayout(HStackLayout(spacing: 6))
    return layout { toolButtons }.disabled(!remote.live)
  }

  @ViewBuilder private var toolButtons: some View {
    let icons = ["hand.draw", "scope", "pencil"]
    let labels = ["Vuốt", "Laser", "Bút"]
    ForEach(icons.indices, id: \.self) { index in
      Button { remote.tool = index } label: {
        Image(systemName: icons[index])
          .frame(maxWidth: .infinity, minHeight: 40)
          .background(remote.tool == index ? Color.teal.opacity(0.22) : .clear,
                      in: RoundedRectangle(cornerRadius: 10))
          .contentShape(Rectangle())
      }
      .accessibilityLabel(labels[index])
      .accessibilityAddTraits(remote.tool == index ? .isSelected : [])
    }
    Button { remote.draw(nil, clear: true) } label: {
      Image(systemName: "eraser").frame(maxWidth: .infinity, minHeight: 40)
        .contentShape(Rectangle())
    }.accessibilityLabel("Xóa nét vẽ")
  }

  private func navigationButton(next: Bool) -> some View {
    Button { remote.send(next ? "+" : "-") } label: {
      Image(systemName: next ? "chevron.right" : "chevron.left")
        .font(.system(size: 34, weight: .semibold))
        .frame(maxWidth: .infinity, minHeight: 64)
        .contentShape(Rectangle())
    }
    .buttonStyle(.plain)
    .foregroundStyle(next ? Color.black : Color.primary)
    .background(Color.teal.opacity(next ? 1 : 0.2), in: RoundedRectangle(cornerRadius: 14))
    .opacity(remote.live && remote.pending == nil ? 1 : 0.45)
    .disabled(!remote.live || remote.pending != nil)
    .accessibilityLabel(next ? "Tiếp" : "Lùi")
  }

  private func gesture(_ size: CGSize) -> some Gesture {
    DragGesture(minimumDistance: 0)
      .onChanged { event in
        guard remote.tool != 0, size.width > 0, size.height > 0 else { return }
        let p = Point(x: min(1280, max(0, event.location.x / size.width * 1280)),
                      y: min(720, max(0, event.location.y / size.height * 720)))
        remote.draw(p, start: !drawing)
        drawing = true
      }
      .onEnded { event in
        if drawing { remote.draw(nil); drawing = false }
        else if abs(event.translation.width) > max(32, abs(event.translation.height)) {
          remote.send(event.translation.width < 0 ? "+" : "-")
        } else if abs(event.translation.width) < 10, abs(event.translation.height) < 10,
                  size.width > 0, size.height > 0 {
          remote.simulationTap?(CGPoint(x: event.location.x / size.width, y: event.location.y / size.height))
        }
      }
  }
}

private struct VolumeControl: UIViewRepresentable {
  let navigation: VolumeNavigation

  func makeUIView(context: Context) -> MPVolumeView {
    let view = MPVolumeView(frame: CGRect(x: 0, y: 0, width: 120, height: 32))
    navigation.control = view
    return view
  }

  func updateUIView(_ view: MPVolumeView, context: Context) {}
}

@MainActor
private final class VolumeNavigation: ObservableObject {
  weak var control: MPVolumeView?
  private var reset = VolumeReset()
  private var observation: NSKeyValueObservation?
  private var generation = UUID()

  func start(_ remote: Remote) throws {
    let session = AVAudioSession.sharedInstance()
    try session.setCategory(.ambient)
    try session.setActive(true)
    let id = generation
    let outputs = session.currentRoute.outputs.map(\.uid)
    observation = session.observe(\.outputVolume, options: [.old, .new]) { [weak self, weak remote] _, change in
      guard let old = change.oldValue, let new = change.newValue else { return }
      Task { @MainActor in
        guard let self, self.generation == id, UIApplication.shared.applicationState == .active,
              AVAudioSession.sharedInstance().currentRoute.outputs.map(\.uid) == outputs else { return }
        guard let action = self.reset.change(from: old, to: new, now: ProcessInfo.processInfo.systemUptime) else { return }
        remote?.send(action.command)
        guard abs(AVAudioSession.sharedInstance().outputVolume - new) < 0.001,
              let slider = self.slider else { return }
        self.apply(action.restore, to: slider)
      }
    }

    let initial = session.outputVolume
    guard VolumeReset.baseline(initial) != initial else { return }
    // SwiftUI can attach the volume control after the audio session starts.
    Task { @MainActor [weak self] in
      for _ in 0..<20 {
        try? await Task.sleep(for: .milliseconds(50))
        guard let self, self.generation == id, UIApplication.shared.applicationState == .active,
              session.currentRoute.outputs.map(\.uid) == outputs else { return }
        guard let slider = self.slider else { continue }
        let level = session.outputVolume
        guard level == initial else { return }
        if let adjusted = self.reset.prepare(level, now: ProcessInfo.processInfo.systemUptime) {
          self.apply(adjusted, to: slider)
        }
        return
      }
    }
  }

  // MPVolumeView's slider may be absent on some audio routes.
  private var slider: UISlider? {
    guard let control, control.window != nil else { return nil }
    return control.subviews.compactMap { $0 as? UISlider }.first { $0.isEnabled }
  }

  private func apply(_ level: Float, to slider: UISlider) {
    slider.setValue(level, animated: false)
    slider.sendActions(for: [.valueChanged, .touchUpInside])
  }

  func stop() {
    guard let observation else { return }
    generation = UUID()
    reset = VolumeReset()
    observation.invalidate()
    self.observation = nil
    try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
  }
}
