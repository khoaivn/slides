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
