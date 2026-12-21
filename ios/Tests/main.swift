import Foundation

func snapshot(_ session: String, _ heartbeat: Int) throws -> Room {
  let data: [String: Any] = [
    "sessionId": session, "presentation": "ncs-fairim", "total": 15, "expiresAt": 2000000000000,
    "state": ["slide": 14, "ack": "[\"+test\",2,\"vi\",4]", "heartbeat": heartbeat]
  ]
  return try JSONDecoder().decode(Room.self, from: JSONSerialization.data(withJSONObject: data))
}

let r = try snapshot("first", 123)
precondition(r.state.commandID == "+test" && r.state.step == 2)
precondition(r.preview?.absoluteString == "https://khoaivn.github.io/slides/NCS-fairIM.html?preview=1&v=first")
precondition(r.command("", target: 15) == nil && r.command("", target: -1) == nil)
precondition(r.command("", target: 0)?.slide == 0)
precondition(r.state.simulationPlaying == false)
precondition(HostState(slide: 0, ack: "[\"id\",0,\"en\",7]", heartbeat: 0).simulationPlaying == true)
precondition(HostState(slide: 0, ack: "[\"id\",0,\"vi\"]", heartbeat: 0).simulationPlaying == nil)
for prefix in ["+", "-", "!b:", "!p:", "!n:", ""] {
  let command = r.command(prefix)!
  precondition(command.id.hasPrefix(prefix) && command.id.count <= 64 && command.slide == 14)
  let json = try JSONSerialization.jsonObject(with: JSONEncoder().encode(command)) as! [String: Any]
  precondition(Set(json.keys) == ["id", "slide"])
}
var pulse = Pulse()
pulse.receive(r, now: 1)
precondition(!pulse.live(at: 1))
pulse.receive(try snapshot("first", 124), now: 2)
precondition(pulse.live(at: 3))
pulse.receive(try snapshot("first", 124), now: 16)
precondition(!pulse.live(at: 17))
pulse.receive(try snapshot("second", 125), now: 18)
precondition(!pulse.live(at: 18))
let source = try String(contentsOfFile: "js/remote.js", encoding: .utf8)
  .replacingOccurrences(of: ": {path:", with: ":{path:")
for (key, file) in Room.decks {
  precondition(source.contains("'\(key)':{path:'\(file).html'") || source.contains("\(key):{path:'\(file).html'"))
  precondition(FileManager.default.fileExists(atPath: file + ".html"))
}
print("Room protocol, navigation, heartbeat and \(Room.decks.count) deck mappings OK")

let emptyRoom = try Room.decodeSnapshot(NSNull(), now: 10)
precondition(emptyRoom == nil)
let payload: [String: Any] = [
  "sessionId": "test", "presentation": "dsa-tree", "total": 5, "expiresAt": 100,
  "state": ["slide": 0, "ack": "", "heartbeat": 20]
]
let activeRoom = try Room.decodeSnapshot(payload, now: 99)
let expiredRoom = try Room.decodeSnapshot(payload, now: 100)
precondition(activeRoom?.sessionId == "test" && expiredRoom == nil)
do {
  _ = try Room.decodeSnapshot(["state": 1], now: 1)
  fatalError("Invalid snapshot accepted")
} catch is DecodingError {}
print("Active, empty, expired and invalid Firebase snapshots OK")

precondition(volumeCommand(from: 0.5, to: 0.5625) == "+")
precondition(volumeCommand(from: 0.5, to: 0.4375) == "-")
precondition(volumeCommand(from: 1, to: 1) == nil)
precondition(volumeCommand(from: 0, to: 0) == nil)
print("Volume navigation OK")

for edge: Float in [0, 1] {
  let level: Float = edge == 0 ? 0.02 : 0.98
  var reset = VolumeReset(level: edge)
  precondition(VolumeReset.baseline(edge) == level)
  reset.willRestore(level, now: 0)
  precondition(reset.change(to: level, now: 0.05) == nil)
  for i in 1...3 {
    let action = reset.change(to: edge, now: Double(i))
    precondition(action?.command == (edge == 0 ? "-" : "+") && action?.restore == level)
    reset.willRestore(level, now: Double(i) + 0.05)
    precondition(reset.change(to: level, now: Double(i) + 0.08) == nil)
  }
}
for level: Float in [0.01, 0.02, 0.25, 0.5, 0.65, 0.98, 0.99] {
  var reset = VolumeReset(level: level)
  for (i, sign) in ["-", "-", "+", "-", "+"].enumerated() {
    let time = Double(i)
    let next = min(1, max(0, level + (sign == "-" ? -0.0625 : 0.0625)))
    let action = reset.change(to: next, now: time)
    precondition(action?.command == sign && action?.restore == level)
    reset.willRestore(level, now: time + 0.05)
    precondition(reset.change(to: level, now: time + 0.07) == nil)
    precondition(reset.change(to: level, now: time + 0.08) == nil)
  }
}
var reversal = VolumeReset(level: 0.5)
precondition(reversal.change(to: 0.5625, now: 0)?.command == "+")
precondition(reversal.change(to: 0.5, now: 0.04)?.command == "-")
reversal.willRestore(0.5625, now: 0.05)
precondition(reversal.change(to: 0.5625, now: 0.3)?.command == "+")
print("Volume decrease, reversal, duplicates, restoration and limits OK")

for width in [808, 818, 750, 724, 667] {
  let height = width == 667 ? 375 : (width < 800 ? 390 : 414)
  let size = landscapePreviewSize(in: CGSize(width: CGFloat(width), height: CGFloat(height)))
  precondition(abs(size.width / size.height - 20.0 / 13.0) < 0.0001)
  precondition(size.width + 136 <= CGFloat(width) + 0.001)
  if width >= 808 { precondition(size.height == CGFloat(height)) }
}
print("Landscape preview aspect, height and control space OK")

for height: CGFloat in [320, 375, 390, 414, 430, 440] {
  let controls = LandscapeControls(height: height)
  let rows = controls.iconRow * 4 + controls.navigationRow * 2
  precondition(abs(rows + 5 * controls.gap + controls.padding - height) < 0.001)
  precondition(controls.navigationRow >= 64 && controls.iconRow >= 40)
}
print("Landscape control rows fit without empty space OK")
