import SwiftUI

/// Live state for the Director: voice listening, regen, the running session timer,
/// and the currently focused beat. Backed by mock data for now — replace
/// `episode` with a feed wired to `apps/voice/`.
@Observable
final class DirectorState {
    var episode: Episode = .mockEpisodeOne
    var currentSceneIndex: Int = 0
    var currentBeatIndex: Int = 0

    var isListening: Bool = false
    var elapsedSeconds: Int = 51
    var directorQuote: String = "oh, that’s a beautiful twist. give me a moment…"
    var directorSpeaking: Bool = true
    var nextBeatChips: [NextBeatChip] = NextBeatChip.defaults

    private var timer: Timer?

    init() { startTicking() }

    deinit { timer?.invalidate() }

    var currentScene: Scene { episode.scenes[currentSceneIndex] }
    var currentBeat: Beat { currentScene.beats[currentBeatIndex] }

    var elapsedFormatted: String {
        let m = elapsedSeconds / 60
        let s = elapsedSeconds % 60
        return String(format: "%02d:%02d", m, s)
    }

    func toggleListening() {
        withAnimation(.easeInOut(duration: 0.3)) {
            isListening.toggle()
        }
    }

    private func startTicking() {
        timer = Timer.scheduledTimer(withTimeInterval: 1.0, repeats: true) { [weak self] _ in
            self?.elapsedSeconds += 1
        }
    }
}

struct NextBeatChip: Identifiable {
    enum Style { case primary, secondary }
    let id: UUID = UUID()
    let label: String
    let style: Style

    static let defaults: [NextBeatChip] = [
        .init(label: "Continue",    style: .primary),
        .init(label: "Add a twist", style: .secondary),
        .init(label: "Flashback",   style: .secondary),
    ]
}
