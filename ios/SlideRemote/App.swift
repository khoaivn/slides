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
  @State private var optionsVisible = false
  @State private var manualRotation = false
  @State private var notesVisible = true
  @State private var dimmedScreen: UIScreen?
  @State private var savedBrightness: CGFloat = 0

  private var blackScreen: Bool { dimmedScreen != nil }
  private var volumeEnabled: Bool {
    (volumeNavigation || blackScreen) && remote.live && phase == .active
  }

  var body: some View {
    GeometryReader { geometry in
      let size = geometry.size
      let landscape = size.width > size.height
      let compact = landscape != manualRotation
      let fullHeight = compact && remote.room != nil
      let insets = geometry.safeAreaInsets
      // After a manual 90° rotation the physical top becomes the left edge.
      let left = fullHeight && landscape ? insets.leading : 0
      let right = fullHeight && landscape ? insets.trailing : 0
      let top = fullHeight ? insets.top : 0
      let bottom = fullHeight ? insets.bottom : 0
      let width = size.width + left + right
      let height = size.height + top + bottom
      content(compact: compact, leadingInset: manualRotation ? top : left)
        .frame(width: manualRotation ? height : width,
               height: manualRotation ? width : height)
        .accessibilityHidden(optionsVisible)
        .overlay {
          if optionsVisible && remote.signedIn { optionsPanel(horizontal: compact) }
        }
        .rotationEffect(.degrees(manualRotation ? (landscape ? -90 : 90) : 0))
        .position(x: width / 2 - left, y: height / 2 - top)
        .onChange(of: landscape) { manualRotation = false }
        .allowsHitTesting(!blackScreen)
        .accessibilityHidden(blackScreen)
    }
    .overlay {
      if blackScreen {
        Color.black
          .ignoresSafeArea()
          .contentShape(Rectangle())
          .onTapGesture(count: 2) { exitBlackScreen() }
          .accessibilityLabel("Thoát màn hình đen")
          .accessibilityAddTraits(.isButton)
          .accessibilityAction { exitBlackScreen() }
      }
    }
    .statusBarHidden(blackScreen || (manualRotation && remote.room != nil))
    .persistentSystemOverlays(blackScreen ? .hidden : .automatic)
    .onChange(of: remote.live) { _, live in
      if !live { exitBlackScreen() }
    }
    .onDisappear { exitBlackScreen() }
  }

  private func enterBlackScreen() {
    guard !blackScreen, remote.live, phase == .active,
          let scene = UIApplication.shared.connectedScenes
            .compactMap({ $0 as? UIWindowScene })
            .first(where: { $0.activationState == .foregroundActive && $0.keyWindow != nil }) else { return }
    savedBrightness = scene.screen.brightness
    dimmedScreen = scene.screen
    scene.screen.brightness = 0
  }

  private func exitBlackScreen() {
    guard let screen = dimmedScreen else { return }
    screen.brightness = savedBrightness
    dimmedScreen = nil
  }

  private var connectionDot: some View {
    TimelineView(.animation(minimumInterval: 0.6, paused: !remote.waitingForHost)) { context in
      let dim = Int(context.date.timeIntervalSinceReferenceDate / 0.6).isMultiple(of: 2)
      Circle()
        .fill(remote.live ? Color.teal : Color.orange)
        .frame(width: 9, height: 9)
        .opacity(remote.waitingForHost && dim ? 0.25 : 1)
        .animation(.easeInOut(duration: 0.3), value: dim)
    }
    .accessibilityLabel(remote.waitingForHost ? "Đang chờ tín hiệu từ máy tính" :
      (remote.live ? "Đã kết nối" : "Chưa kết nối"))
  }

  private func content(compact: Bool, leadingInset: CGFloat) -> some View {
    return ZStack {
      if compact, let room = remote.room {
        landscapePanel(room, leadingInset: leadingInset)
      } else {
        VStack(spacing: 10) {
          HStack {
            connectionDot
            Text(remote.room?.presentation.uppercased() ?? "Slide Remote").font(.headline)
              .lineLimit(1).minimumScaleFactor(0.65)
            Spacer(minLength: 0)
            if let direction = volume.direction {
              Image(systemName: direction == "-" ? "arrow.left" : "arrow.right")
                .foregroundStyle(.teal)
            }
            if remote.room != nil {
              displayButtons(compact: false)
            }
            if remote.signedIn {
              optionsMenu()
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
            slidePreview(room)
              .aspectRatio(16/9, contentMode: .fit)
              .clipShape(RoundedRectangle(cornerRadius: 8))
              .shadow(color: .black.opacity(0.12), radius: 5)
            HStack(spacing: 6) { toolButtons() }.disabled(!remote.live)
            if notesVisible { notes(room).frame(maxHeight: .infinity) }
            HStack(spacing: 10) {
              navigationButton(next: false)
              slidePicker(room)
              navigationButton(next: true)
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
      }
    }
    .background {
      if volumeEnabled {
        VolumeControl(navigation: volume)
          .frame(width: 120, height: 32)
          .opacity(0.01)
          .allowsHitTesting(false)
          .accessibilityHidden(true)
      }
    }
    .onChange(of: volumeEnabled, initial: true) { _, enabled in
      volume.stop()
      guard enabled else { return }
      do {
        try volume.start(remote)
      } catch {
        exitBlackScreen()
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
      if value != .active { optionsVisible = false; exitBlackScreen() }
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

  private func optionsMenu(side: CGFloat = 40, rowHeight: CGFloat? = nil) -> some View {
    Button { optionsVisible = true } label: {
      Image(systemName: "ellipsis.circle")
        .font(.system(size: min(28, side * 0.62)))
        .frame(width: side, height: rowHeight ?? max(44, side))
        .contentShape(Rectangle())
    }.accessibilityLabel("Tùy chọn")
  }

  private func optionsPanel(horizontal: Bool) -> some View {
    let layout = horizontal ? AnyLayout(HStackLayout(spacing: 20)) : AnyLayout(VStackLayout(spacing: 8))
    let colors = [("Trắng", "#ffffff"), ("Xám xanh", "#f5f7fa"), ("Kem", "#fbfaf6"), ("Xanh nhạt", "#eef5f1")]
    return ZStack {
      Color.black.opacity(0.35).ignoresSafeArea()
        .onTapGesture { optionsVisible = false }
        .accessibilityHidden(true)
      VStack(spacing: 8) {
        HStack {
          Text("Tùy chọn").font(.headline)
          Spacer()
          Button { optionsVisible = false } label: {
            Image(systemName: "xmark.circle.fill").font(.title2).frame(width: 44, height: 44)
          }.accessibilityLabel("Đóng")
        }
        Divider()
        layout {
          Toggle("Chuyển slide bằng âm lượng", isOn: $volumeNavigation)
            .fixedSize(horizontal: false, vertical: true)
          Button("Tải lại", systemImage: "arrow.clockwise") {
            optionsVisible = false
            reconnect()
          }.frame(minHeight: 44)
          Button("Đăng xuất", systemImage: "rectangle.portrait.and.arrow.right", role: .destructive) {
            optionsVisible = false
            remote.logout()
          }.frame(minHeight: 44)
        }
        Divider()
        Text("Màu nền").font(.subheadline).foregroundStyle(.secondary)
        LazyVGrid(columns: Array(repeating: GridItem(.flexible()), count: horizontal ? 4 : 2)) {
          ForEach(colors, id: \.1) { name, hex in
            Button {
              optionsVisible = false
              remote.background(hex)
            } label: {
              Text(name).font(.subheadline).frame(maxWidth: .infinity, minHeight: 44)
                .background((remote.room?.background ?? "#ffffff") == hex
                  ? Color.teal.opacity(0.2) : Color.secondary.opacity(0.1), in: RoundedRectangle(cornerRadius: 10))
            }
          }
        }.disabled(!remote.live)
      }
      .padding(.horizontal, 16)
      .padding(.vertical, 10)
      .frame(maxWidth: horizontal ? 620 : 350)
      .background(.regularMaterial, in: RoundedRectangle(cornerRadius: 20))
      .padding(12)
      .accessibilityAddTraits(.isModal)
      .accessibilityAction(.escape) { optionsVisible = false }
    }
  }

  @ViewBuilder private func displayButtons(compact: Bool, side: CGFloat = 40, rowHeight: CGFloat? = nil) -> some View {
    if !compact {
      Button {
        notesVisible.toggle()
      } label: {
        Image(systemName: notesVisible ? "note.text" : "note")
          .frame(width: side, height: rowHeight ?? max(44, side)).contentShape(Rectangle())
      }.accessibilityLabel(notesVisible ? "Ẩn ghi chú" : "Hiện ghi chú")
    }
    Button {
      manualRotation.toggle()
    } label: {
      Image(systemName: "rotate.right").frame(width: side, height: rowHeight ?? max(44, side)).contentShape(Rectangle())
    }.accessibilityLabel(compact ? "Xoay dọc" : "Xoay ngang")
    Button { enterBlackScreen() } label: {
      Image(systemName: "moon.fill")
        .frame(width: side, height: rowHeight ?? max(44, side)).contentShape(Rectangle())
    }
    .disabled(!remote.live)
    .accessibilityLabel("Màn hình đen")
    .accessibilityHint("Chạm hai lần để thoát")
    .help("Màn hình đen · Chạm hai lần để thoát")
  }

  @ViewBuilder private func slidePreview(_ room: Room) -> some View {
    if let url = room.preview {
      Color.white
        .overlay {
          Preview(remote: remote, url: url).id("\(room.sessionId)-\(revision)")
        }
        .overlay {
          GeometryReader { geometry in
            Color.clear.contentShape(Rectangle()).gesture(gesture(geometry.size))
          }
        }
        .clipped()
    } else { Text("Chưa hỗ trợ xem trước bài này.") }
  }

  private func notes(_ room: Room) -> some View {
    VStack(alignment: .leading, spacing: 6) {
      Text("Ghi chú").font(.headline)
      ScrollView {
        Text(remote.notes.isEmpty ? "Không có ghi chú" : remote.notes)
          .frame(maxWidth: .infinity, alignment: .leading)
      }.id(room.state.slide)
    }
  }

  private func landscapePanel(_ room: Room, leadingInset: CGFloat) -> some View {
    GeometryReader { bounds in
      let size = landscapePreviewSize(in: bounds.size)
      let controls = LandscapeControls(height: bounds.size.height)
      let width = bounds.size.width - size.width
      let side = (width - 6) / 3
      let iconSize = min(30, controls.iconRow * 0.52)
      HStack(spacing: 0) {
        VStack(spacing: controls.gap) {
          HStack(spacing: 0) {
            displayButtons(compact: true, side: side, rowHeight: controls.iconRow)
            optionsMenu(side: side, rowHeight: controls.iconRow)
          }
          .font(.system(size: iconSize))
          .frame(maxWidth: .infinity, minHeight: controls.iconRow, maxHeight: controls.iconRow)
          HStack(spacing: 4) {
            connectionDot.padding(.leading, leadingInset / 2)
            slidePicker(room)
            if let direction = volume.direction {
              Image(systemName: direction == "-" ? "arrow.left" : "arrow.right")
                .foregroundStyle(.teal)
            }
          }
          .font(.headline)
          .lineLimit(1)
          .minimumScaleFactor(0.65)
          .frame(maxWidth: .infinity, minHeight: controls.iconRow, maxHeight: controls.iconRow)
          .background(.secondary.opacity(0.08), in: RoundedRectangle(cornerRadius: 12))
          Group {
            if !remote.message.isEmpty {
              Text(remote.message).font(.caption).lineLimit(4).padding(.leading, leadingInset)
            } else {
              LazyVGrid(columns: [GridItem(.flexible()), GridItem(.flexible())], spacing: controls.gap) {
                toolButtons(height: controls.iconRow, leadingInset: leadingInset)
              }
              .font(.system(size: iconSize))
              .disabled(!remote.live)
            }
          }
          .frame(height: controls.iconRow * 2 + controls.gap)
          let playing = room.state.simulationPlaying
          HStack(spacing: controls.gap) {
            playbackButton("!b:", "backward.end.fill", "Bước trước")
            playbackButton("!p:", playing == true ? "pause.fill" : "play.fill",
                           playing == true ? "Tạm dừng mô phỏng" : "Chạy mô phỏng")
            playbackButton("!n:", "forward.end.fill", "Bước tiếp theo")
          }
          .font(.system(size: min(iconSize, side * 0.5)))
          .frame(height: controls.navigationRow)
          .disabled(!remote.live || remote.pending != nil || playing == nil)
          HStack(spacing: controls.gap) {
            navigationButton(next: false, height: controls.navigationRow)
            navigationButton(next: true, height: controls.navigationRow)
          }
        }
        .padding(.trailing, 6)
        .padding(.top, 6)
        .padding(.bottom, controls.padding - 6)
        .frame(width: width)
        slidePreview(room)
          .frame(width: size.width, height: size.height)
      }
      .frame(width: bounds.size.width, height: bounds.size.height)
    }
  }

  @ViewBuilder private func toolButtons(height: CGFloat = 40, leadingInset: CGFloat = 0) -> some View {
    let icons = ["hand.draw", "scope", "pencil"]
    let labels = ["Vuốt", "Laser", "Bút"]
    ForEach(icons.indices, id: \.self) { index in
      Button { remote.tool = index } label: {
        Image(systemName: icons[index])
          .padding(.leading, index.isMultiple(of: 2) ? leadingInset : 0)
          .frame(maxWidth: .infinity, minHeight: height)
          .background(remote.tool == index ? Color.teal.opacity(0.22) : .clear,
                      in: RoundedRectangle(cornerRadius: 10))
          .contentShape(Rectangle())
      }
      .accessibilityLabel(labels[index])
      .accessibilityAddTraits(remote.tool == index ? .isSelected : [])
    }
    Button { remote.draw(nil, clear: true) } label: {
      Image(systemName: "eraser").frame(maxWidth: .infinity, minHeight: height)
        .contentShape(Rectangle())
    }.accessibilityLabel("Xóa nét vẽ")
  }

  private func playbackButton(_ command: String, _ icon: String, _ label: String) -> some View {
    Button { remote.send(command) } label: {
      Image(systemName: icon)
        .frame(maxWidth: .infinity, maxHeight: .infinity)
        .background(Color.teal.opacity(0.12), in: RoundedRectangle(cornerRadius: 10))
        .contentShape(Rectangle())
    }
    .accessibilityLabel(label)
  }

  private func navigationButton(next: Bool, height: CGFloat = 64) -> some View {
    Button { remote.send(next ? "+" : "-") } label: {
      Image(systemName: next ? "chevron.right" : "chevron.left")
        .font(.system(size: 34, weight: .semibold))
        .frame(maxWidth: .infinity, minHeight: height)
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
  @Published private(set) var direction: String?
  private var reset = VolumeReset(level: 0)
  private var restoreTask: Task<Void, Never>?
  private var feedbackTask: Task<Void, Never>?
  private var observation: NSKeyValueObservation?
  private var generation = UUID()

  func start(_ remote: Remote) throws {
    let session = AVAudioSession.sharedInstance()
    try session.setCategory(.ambient)
    try session.setActive(true)
    let id = generation
    let outputs = session.currentRoute.outputs.map(\.uid)
    let initial = session.outputVolume
    reset = VolumeReset(level: initial)
    observation = session.observe(\.outputVolume, options: [.new]) { [weak self, weak remote] _, change in
      guard let new = change.newValue else { return }
      Task { @MainActor in
        guard let self, self.generation == id, UIApplication.shared.applicationState == .active,
              AVAudioSession.sharedInstance().currentRoute.outputs.map(\.uid) == outputs else { return }
        guard let action = self.reset.change(to: new, now: ProcessInfo.processInfo.systemUptime) else { return }
        self.direction = action.command
        self.feedbackTask?.cancel()
        self.feedbackTask = Task { @MainActor [weak self, weak remote] in
          // A quick reversal can arrive before Firebase acknowledges the first step.
          for _ in 0..<20 {
            if remote?.pending == nil { break }
            try? await Task.sleep(for: .milliseconds(20))
            guard !Task.isCancelled else { return }
          }
          guard !Task.isCancelled, self?.generation == id else { return }
          remote?.send(action.command)
          try? await Task.sleep(for: .milliseconds(450))
          if !Task.isCancelled { self?.direction = nil }
        }
        self.restore(action.restore, from: new, outputs: outputs)
      }
    }
    let adjusted = VolumeReset.baseline(initial)
    if adjusted != initial { restore(adjusted, from: initial, outputs: outputs) }
  }

  private func restore(_ target: Float, from source: Float, outputs: [String]) {
    restoreTask?.cancel()
    restoreTask = Task { @MainActor [weak self] in
      let session = AVAudioSession.sharedInstance()
      for delay in [50, 100, 200] {
        try? await Task.sleep(for: .milliseconds(delay))
        guard !Task.isCancelled, let self, UIApplication.shared.applicationState == .active,
              session.currentRoute.outputs.map(\.uid) == outputs else { return }
        let current = session.outputVolume
        if abs(current - target) < 0.001 {
          self.reset = VolumeReset(level: current)
          return
        }
        guard abs(current - source) < 0.001 else { return }
        guard let slider = self.slider else { continue }
        self.reset.willRestore(target, now: ProcessInfo.processInfo.systemUptime)
        self.apply(target, to: slider)
        if abs(session.outputVolume - target) < 0.001 {
          self.reset = VolumeReset(level: session.outputVolume)
          return
        }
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
    restoreTask?.cancel()
    feedbackTask?.cancel()
    direction = nil
    observation.invalidate()
    self.observation = nil
    try? AVAudioSession.sharedInstance().setActive(false, options: .notifyOthersOnDeactivation)
  }
}
