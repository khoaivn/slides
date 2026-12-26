import Foundation

struct HostState: Decodable {
  let slide: Int
  let ack: String
  let heartbeat: Double

  var fields: [Any] {
    (try? JSONSerialization.jsonObject(with: Data(ack.utf8)) as? [Any]) ?? [ack]
  }

  // The presenter packs playback into bit 0 of its simulation state.
  var simulationPlaying: Bool? {
    guard let state = fields.dropFirst(3).first as? Int else { return nil }
    return state & 1 == 1
  }

  var commandID: String { fields.first as? String ?? "" }
  var step: Int { fields.dropFirst().first as? Int ?? 0 }
}

struct Point: Codable {
  let x: Double
  let y: Double
}

struct Annotation: Codable {
  let slide: Int
  let laser: Bool
  let x: Double
  let y: Double
  let ink: String
  let at: Double
}

struct Room: Decodable {
  let sessionId: String
  let presentation: String
  let total: Int
  let expiresAt: Double
  let background: String?
  let state: HostState
  let presenterAnnotation: Annotation?
  let annotation: Annotation?

  static func decodeSnapshot(_ object: Any?, now: Double) throws -> Room? {
    guard let object, !(object is NSNull) else { return nil }
    guard JSONSerialization.isValidJSONObject(object) else { throw CocoaError(.coderReadCorrupt) }
    let data = try JSONSerialization.data(withJSONObject: object)
    let room = try JSONDecoder().decode(Room.self, from: data)
    return room.expiresAt > now ? room : nil
  }

  static let decks: [String: String] = [
    "dsa-hash": "DSA-hash", "dsa-search": "DSA-search", "dsa-linked-lists": "DSA-linked-lists",
    "dsa-stackqueue": "DSA-stackqueue", "dsa-tree": "DSA-tree",
    "dsa-introdution": "DSA-introduction", "dsa-sort": "DSA-sort",
    "ltc-operators": "LTC-operators",
    "ltc-data-types": "LTC-data-types",
    "ltc-control": "LTC-control",
    "ltc-arrays": "LTC-arrays",
    "ltc-pointers": "LTC-pointers",
    "ltc-functions": "LTC-functions",
    "ltc-struct": "LTC-struct",
    "ltc-file": "LTC-file",
    "dsa-complexity": "DSA-complexity", "ltc-introduction": "LTC-introduction",
    "ncs-fairim": "NCS-fairIM", "ncs-soict": "NCS-Soict2026", "csonet": "NCS-Csonet2026"
  ]

  var preview: URL? {
    guard let name = Self.decks[presentation] else { return nil }
    var url = URLComponents(string: "https://khoaivn.github.io/khoai/\(name).html")!
    url.queryItems = [URLQueryItem(name: "preview", value: "1"), URLQueryItem(name: "v", value: sessionId)]
    return url.url
  }

  func command(_ prefix: String, target: Int? = nil) -> Command? {
    let slide = target ?? state.slide
    guard (0..<total).contains(slide) else { return nil }
    // The host interprets + and - as steps, including animations on the last slide.
    return Command(id: prefix + UUID().uuidString, slide: slide)
  }
}

struct Command: Encodable {
  let id: String
  let slide: Int
}

struct Pulse {
  private var session = ""
  private var last: Double?
  private var seen: TimeInterval?

  mutating func receive(_ room: Room, now: TimeInterval) {
    if session != room.sessionId {
      session = room.sessionId
      last = nil
      seen = nil
    }
    if let last, room.state.heartbeat != last { seen = now }
    last = room.state.heartbeat
  }

  func live(at now: TimeInterval) -> Bool {
    guard let seen else { return false }
    return now - seen < 15
  }
}

func volumeCommand(from old: Float, to new: Float) -> String? {
  guard new != old else { return nil }
  return new > old ? "+" : "-"
}

// Track actual output levels independently of KVO's oldValue. Some audio
// routes coalesce notifications when the slider restores the previous level.
struct VolumeReset {
  private(set) var level: Float
  private var expected: Float?
  private var deadline: TimeInterval = 0

  init(level: Float) { self.level = level }

  static func baseline(_ level: Float) -> Float {
    if level == 0 { return 0.02 }
    if level == 1 { return 0.98 }
    return level
  }

  mutating func willRestore(_ target: Float, now: TimeInterval) {
    expected = target
    deadline = now + 0.15
  }

  mutating func change(to new: Float, now: TimeInterval) -> (command: String, restore: Float)? {
    let previous = level
    guard abs(new - previous) > 0.0001 else { return nil }
    level = new
    defer { expected = nil }
    if let expected, now <= deadline, abs(new - expected) < 0.001 { return nil }
    guard let command = volumeCommand(from: previous, to: new) else { return nil }
    return (command, Self.baseline(previous))
  }
}

// MacBook Air 2560 × 1664. Reserve room for the controls on narrower phones.
func landscapePreviewSize(in available: CGSize) -> CGSize {
  let ratio: CGFloat = 20.0 / 13.0
  let height = min(available.height, max(0, available.width - 136) / ratio)
  return CGSize(width: height * ratio, height: height)
}

// Six rows: display controls, picker, two tool rows, playback and slide navigation.
struct LandscapeControls {
  let gap: CGFloat
  let iconRow: CGFloat
  let navigationRow: CGFloat
  let padding: CGFloat

  init(height: CGFloat) {
    gap = height >= 375 ? 6 : 3
    padding = height >= 375 ? 24 : 12
    let available = height - padding - 5 * gap
    iconRow = min(64, max(40, (available - 128) / 4), available * 0.15)
    navigationRow = (available - iconRow * 4) / 2
  }
}
