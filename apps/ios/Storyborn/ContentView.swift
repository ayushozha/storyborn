import SwiftUI

struct ContentView: View {
    @Environment(DirectorState.self) private var director

    var body: some View {
        ZStack(alignment: .bottom) {
            StorybornColors.paper.ignoresSafeArea()

            VStack(spacing: 0) {
                NavBar()

                ScrollView(showsIndicators: false) {
                    VStack(alignment: .leading, spacing: 0) {
                        DirectorPresenceStrip()
                            .padding(.bottom, 28)

                        SceneHeader(scene: director.currentScene, beatCount: 8)
                            .padding(.bottom, 24)

                        VStack(alignment: .leading, spacing: 14) {
                            BeatHeader(beat: director.currentBeat)

                            PanelView(panel: director.currentBeat.panel)

                            VStack(alignment: .leading, spacing: 18) {
                                ScriptView(block: director.currentBeat.script)
                                    .padding(.top, 8)

                                ForEach(director.currentBeat.dialogue) { line in
                                    DialogueBlock(line: line)
                                }
                            }

                            if let retcon = director.currentBeat.canonRetcon {
                                CanonRetconBlock(retcon: retcon)
                                    .padding(.top, 6)
                            }

                            VStack(alignment: .leading, spacing: 0) {
                                Divider()
                                    .background(StorybornColors.ink.opacity(0.08))
                                    .padding(.top, 6)
                                NextBeatChips(chips: director.nextBeatChips)
                                    .padding(.top, 22)
                            }
                            .padding(.top, 6)

                            Color.clear.frame(height: 100) // breathing room above mic bar
                        }
                    }
                    .padding(.horizontal, 24)
                }
            }

            MicBar()
        }
    }
}

#Preview {
    ContentView()
        .environment(DirectorState())
}
