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
  @State private var revision = 0
  @State private var drawing = false
  @Environment(\.verticalSizeClass) private var height
  private var compact: Bool { height == .compact }

  var body: some View {
    VStack(spacing: compact ? 6 : 16) {
      HStack {
        Circle().fill(remote.live ? Color.teal : Color.orange).frame(width: 9, height: 9)
        Text(remote.room?.presentation.uppercased() ?? "Slide Remote").font(.headline)
        Spacer()
        if remote.signedIn {
          Menu {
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
        let layout = compact ? AnyLayout(HStackLayout(spacing: 14)) : AnyLayout(VStackLayout(spacing: 16))
        layout {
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
          VStack(alignment: .leading, spacing: 10) {
            HStack {
              Picker("Công cụ", selection: $remote.tool) {
                Image(systemName: "hand.draw").tag(0).accessibilityLabel("Vuốt")
                Image(systemName: "scope").tag(1).accessibilityLabel("Laser")
                Image(systemName: "pencil").tag(2).accessibilityLabel("Bút")
              }.pickerStyle(.segmented)
              Button { remote.draw(nil, clear: true) } label: {
                Image(systemName: "eraser").frame(width: 38, height: 38)
              }.accessibilityLabel("Xóa nét vẽ")
            }.disabled(!remote.live)
            Text("Ghi chú").font(.headline)
            ScrollView {
              Text(remote.notes.isEmpty ? "Không có ghi chú" : remote.notes)
                .frame(maxWidth: .infinity, alignment: .leading)
            }.id(room.state.slide)
          }.frame(maxWidth: .infinity, maxHeight: .infinity)
        }
        HStack {
          Button { remote.send("-") } label: {
            Image(systemName: "chevron.left").frame(maxWidth: .infinity, minHeight: 32)
          }.buttonStyle(.bordered).accessibilityLabel("Lùi")
          Menu {
            ForEach(0..<room.total, id: \.self) { i in
              Button("\(i + 1)  " + (remote.labels.indices.contains(i) ? remote.labels[i] : "")) {
                remote.send("", target: i)
              }
            }
          } label: {
            Text("\(room.state.slide + 1) / \(room.total)").monospacedDigit().frame(minWidth: 90)
          }
          Button { remote.send("+") } label: {
            Image(systemName: "chevron.right").frame(maxWidth: .infinity, minHeight: 32)
          }.buttonStyle(.borderedProminent).accessibilityLabel("Tiếp")
        }.disabled(!remote.live || remote.pending != nil)
      } else {
        Spacer()
        Image(systemName: "rectangle.on.rectangle").font(.largeTitle).foregroundStyle(.teal)
        Text(remote.message.isEmpty ? "Đang kết nối với Firebase…" : remote.message)
          .multilineTextAlignment(.center)
        Button("Kết nối lại") { reconnect() }.buttonStyle(.borderedProminent)
        Spacer()
      }
    }.padding(.horizontal).padding(.vertical, compact ? 4 : 12)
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
