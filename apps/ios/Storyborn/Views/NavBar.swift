import SwiftUI

struct NavBar: View {
    @Environment(DirectorState.self) private var director
    @State private var breathe = false

    var body: some View {
        HStack(spacing: 10) {
            DirectorAvatarView(size: 32)
                .scaleEffect(breathe ? 1.04 : 1.0)
                .animation(StorybornMotion.breathe, value: breathe)
                .onAppear { breathe = true }

            VStack(alignment: .leading, spacing: 2) {
                Text("Storyborn")
                    .font(.storyborn(.display(17)))
                    .foregroundStyle(StorybornColors.ink)

                Text("EP \(String(format: "%02d", director.episode.number)) · SCENE \(String(format: "%02d", director.currentScene.number))")
                    .font(.storyborn(.mono(8, .regular)))
                    .tracking(StorybornTracking.labelWider)
                    .foregroundStyle(StorybornColors.dust)
            }

            Spacer()

            Button {} label: {
                VStack(spacing: 4) {
                    Capsule().fill(StorybornColors.ink).frame(width: 16, height: 1.5)
                    Capsule().fill(StorybornColors.ink).frame(width: 16, height: 1.5)
                }
                .padding(4)
            }
            .buttonStyle(.plain)
        }
        .padding(.horizontal, 24)
        .padding(.top, 8)
        .padding(.bottom, 14)
    }
}
