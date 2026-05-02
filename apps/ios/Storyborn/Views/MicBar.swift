import SwiftUI

/// Sticky bottom bar: image attach, text/voice prompt, and the mic FAB that
/// toggles between the vermilion (idle) and slate (listening) states.
struct MicBar: View {
    @Environment(DirectorState.self) private var director
    @State private var floating = false

    var body: some View {
        HStack(spacing: 12) {
            Button {} label: {
                Image(systemName: "photo.badge.plus")
                    .font(.system(size: 15, weight: .light))
                    .foregroundStyle(StorybornColors.inkMute)
                    .frame(width: 36, height: 36)
                    .overlay(
                        Circle().strokeBorder(StorybornColors.ink.opacity(0.18), lineWidth: 0.5)
                    )
                    .clipShape(Circle())
            }
            .buttonStyle(.plain)

            HStack {
                Text("speak, or type direction…")
                    .font(.storyborn(.serifItalic(13)))
                    .foregroundStyle(StorybornColors.dust)
                Spacer()
            }
            .padding(.horizontal, 16)
            .padding(.vertical, 10)
            .background(Color.white)
            .overlay(
                Capsule().strokeBorder(StorybornColors.ink.opacity(0.12), lineWidth: 0.5)
            )
            .clipShape(Capsule())

            Button { director.toggleListening() } label: {
                Image(systemName: "mic.fill")
                    .font(.system(size: 18, weight: .heavy))
                    .foregroundStyle(StorybornColors.paper)
                    .frame(width: 48, height: 48)
                    .background(
                        Circle()
                            .fill(director.isListening ? StorybornColors.slate : StorybornColors.vermilion)
                    )
                    .overlay(
                        Circle().strokeBorder(
                            (director.isListening ? StorybornColors.slate : StorybornColors.vermilion).opacity(0.2),
                            lineWidth: 1
                        )
                    )
                    .shadow(
                        color: (director.isListening ? StorybornColors.slate : StorybornColors.vermilion).opacity(0.45),
                        radius: 14,
                        x: 0,
                        y: 12
                    )
                    .offset(y: floating ? -4 : 0)
                    .animation(StorybornMotion.float, value: floating)
            }
            .buttonStyle(.plain)
        }
        .padding(.horizontal, 20)
        .padding(.top, 14)
        .padding(.bottom, 10)
        .background(
            LinearGradient(
                colors: [
                    StorybornColors.paper.opacity(0),
                    StorybornColors.paper.opacity(0.95),
                    StorybornColors.paper
                ],
                startPoint: .top,
                endPoint: .bottom
            )
        )
        .onAppear { floating = true }
    }
}
