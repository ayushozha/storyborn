import Foundation

struct Episode: Identifiable {
    let id: UUID = UUID()
    let number: Int
    let title: String
    var scenes: [Scene]
}

struct Scene: Identifiable {
    let id: UUID = UUID()
    let number: Int
    let koreanLabel: String
    let title: String
    var beats: [Beat]
}

struct Beat: Identifiable {
    enum Status { case draft, regenerating, revised, locked }

    let id: UUID = UUID()
    let number: Int
    let timestamp: TimeInterval
    let sluglineDescription: String
    var script: ScriptBlock
    var dialogue: [DialogueLine]
    var panel: Panel
    var status: Status
    var canonRetcon: CanonRetcon?
}

struct ScriptBlock {
    var prefix: String
    var retconHighlight: String?
    var trailingCursor: Bool
}

struct DialogueLine: Identifiable {
    let id: UUID = UUID()
    let character: String
    let direction: String?
    let line: String
}

struct Panel: Identifiable {
    enum Phase { case idle, regenerating, locked }

    let id: UUID = UUID()
    let panelNumber: Int
    var phase: Phase
}

struct CanonRetcon: Identifiable {
    let id: UUID = UUID()
    let timestamp: TimeInterval
    let from: String
    let to: String
    let syncing: [String]
}

struct Character: Identifiable {
    let id: UUID = UUID()
    let name: String
    let role: String
}

extension Beat {
    static let mockBeat03 = Beat(
        number: 3,
        timestamp: 51,
        sluglineDescription: "EXT. NEON ALLEY — RAIN — NIGHT",
        script: ScriptBlock(
            prefix: "Across the alley, a figure in a black hood watches him. ",
            retconHighlight: "His sister.",
            trailingCursor: true
        ),
        dialogue: [
            DialogueLine(
                character: "SERAPHINA",
                direction: "whisper",
                line: "Brother. You shouldn’t have come back."
            )
        ],
        panel: Panel(panelNumber: 3, phase: .regenerating),
        status: .revised,
        canonRetcon: CanonRetcon(
            timestamp: 51,
            from: "Seraphina · unknown villain",
            to: "sister of the prince",
            syncing: ["PNL 03", "PNL 07", "CAST"]
        )
    )
}

extension Scene {
    static let mockSceneTwo = Scene(
        number: 2,
        koreanLabel: "第二場",
        title: "The confession.",
        beats: [.mockBeat03]
    )
}

extension Episode {
    static let mockEpisodeOne = Episode(
        number: 1,
        title: "The return.",
        scenes: [.mockSceneTwo]
    )
}
