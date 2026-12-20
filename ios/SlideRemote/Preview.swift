import SwiftUI
import WebKit

struct Preview: UIViewRepresentable {
  @ObservedObject var remote: Remote
  let url: URL

  func makeCoordinator() -> Bridge { Bridge(remote) }

  func makeUIView(context: Context) -> WKWebView {
    // Match the 832-point MacBook Air viewport at any preview height.
    let configuration = WKWebViewConfiguration()
    let scaleProgress = WKUserScript(source: """
      const style = document.createElement('style');
      style.textContent = `
        body.preview:has(> .presentation-sections) {
          --section-bar-height: calc(100dvh * 24 / 832);
        }
        body.preview .presentation-sections {
          font-size: calc(100dvh * 16 / 832);
          -webkit-text-size-adjust: none;
        }
        body.preview > .progress {
          height: calc(100dvh * 4 / 832);
        }
        body.preview:has(> .progress) #deck {
          height: calc(100dvh * 828 / 832);
        }
      `;
      document.head.append(style);
      """, injectionTime: .atDocumentEnd, forMainFrameOnly: true, in: .defaultClient)
    configuration.userContentController.addUserScript(scaleProgress)
    let web = WKWebView(frame: .zero, configuration: configuration)
    web.navigationDelegate = context.coordinator
    web.scrollView.isScrollEnabled = false
    web.scrollView.contentInsetAdjustmentBehavior = .never
    web.isUserInteractionEnabled = false
    remote.simulationTap = { [weak web, weak remote] point in
      guard let remote, let room = remote.room else { return }
      web?.callAsyncJavaScript(
        "return window.deckRemote?.interactionAt?.(x * innerWidth, y * innerHeight) ?? null",
        arguments: ["x": point.x, "y": point.y], in: nil, in: .page
      ) { result in
        guard case let .success(value) = result, let code = value as? String,
              ["p", "n", "b", "r", "c"].contains(code),
              remote.room?.sessionId == room.sessionId, remote.room?.state.slide == room.state.slide else { return }
        remote.send("!\(code):")
      }
    }
    web.load(URLRequest(url: url))
    return web
  }

  func updateUIView(_ web: WKWebView, context: Context) {
    context.coordinator.sync(web)
  }

  @MainActor
  final class Bridge: NSObject, WKNavigationDelegate {
    let remote: Remote
    var ready = false
    var last = ""
    init(_ remote: Remote) { self.remote = remote }

    func webView(_ webView: WKWebView, didFinish navigation: WKNavigation!) {
      ready = true
      sync(webView)
    }

    func webView(_ webView: WKWebView, didFailProvisionalNavigation navigation: WKNavigation!, withError error: Error) {
      remote.notes = "Không tải được slide. Chọn Tải lại trong menu."
    }

    func sync(_ web: WKWebView) {
      guard ready, let room = remote.room, web.url?.host == "khoaivn.github.io" else { return }
      // Pass only display data to the deck. Firebase credentials stay in Swift.
      struct Frame: Encodable {
        let slide: Int
        let ack: String
        let background: String
        let phone: Annotation?
        let host: Annotation?
      }
      let frame = Frame(slide: room.state.slide, ack: room.state.ack, background: room.background ?? "#ffffff",
                        phone: remote.mark, host: room.presenterAnnotation)
      guard let data = try? JSONEncoder().encode(frame) else { return }
      let json = String(decoding: data, as: UTF8.self)
      guard json != last else { return }
      last = json
      web.evaluateJavaScript("""
      (() => {
        const d = window.deckRemote, f = \(json);
        let ack = [];
        try { ack = JSON.parse(f.ack); } catch {}
        if (ack[2] && document.documentElement.lang !== ack[2]) d.setLanguage?.(ack[2]);
        d.background(f.background);
        d.sync(f.slide, ack[1] || 0);
        d.syncInteraction?.(ack[3]);
        if (f.host?.slide === f.slide) d.annotation(f.host, true);
        if (f.phone?.slide === f.slide) d.annotation(f.phone);
        return [d.notes(), d.labels()];
      })()
      """) { [weak self] result, error in
        guard let self, self.last == json, self.remote.room?.sessionId == room.sessionId else { return }
        guard let parts = result as? [Any], parts.count == 2 else {
          self.remote.notes = "Không đọc được bài trình chiếu. Chọn Tải lại trong menu."
          return
        }
        self.remote.notes = parts[0] as? String ?? ""
        self.remote.labels = parts[1] as? [String] ?? []
      }
    }
  }
}
