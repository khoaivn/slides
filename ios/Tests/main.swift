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
for prefix in ["+", "-", "!p:", ""] {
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

var reset = VolumeReset()
for level: Float in [0.01, 0.65, 0.99] {
  precondition(reset.prepare(level, now: 0) == nil)
}
for edge: Float in [0, 1] {
  let level: Float = edge == 0 ? 0.02 : 0.98
  precondition(reset.prepare(edge, now: 0) == level)
  precondition(reset.change(from: edge, to: level, now: 0.1) == nil)
  for _ in 0..<3 {
    let action = reset.change(from: level, to: edge, now: 0.2)
    precondition(action?.command == (edge == 0 ? "-" : "+") && action?.restore == level)
    precondition(reset.change(from: edge, to: level, now: 0.3) == nil)
  }
}
for level: Float in [0.02, 0.65, 0.98] {
  let changed = level == 0.98 ? level - 0.0625 : level + 0.0625
  let action = reset.change(from: level, to: changed, now: 1)
  precondition(action?.restore == level && action?.command == (level == 0.98 ? "-" : "+"))
  precondition(reset.change(from: changed, to: level, now: 1.1) == nil)
}
precondition(reset.change(from: 0.65, to: 0.6, now: 2)?.restore == 0.65)
precondition(reset.change(from: 0.6, to: 0.55, now: 2.1)?.restore == 0.65)
precondition(reset.change(from: 0.55, to: 0.65, now: 2.2) == nil)
precondition(reset.change(from: 0.65, to: 0.7, now: 3)?.restore == 0.65)
precondition(reset.change(from: 0.7, to: 0.65, now: 4)?.restore == 0.7)
print("Volume reset, repeated presses and timeout OK")
