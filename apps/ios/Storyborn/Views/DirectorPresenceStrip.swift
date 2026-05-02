import SwiftUI

/// Live director status bar: who's speaking, what they just said, and a live
/// waveform. Sits just under the nav bar.
struct DirectorPresenceStrip: View {
    @Environment(DirectorState.self) private var director

    var body: some View {
        HStack(spacing: 12) {
            VStack(alignment: .leading, spacing: 4) {
                Text("DIRECTOR GEON · LIVE")
                    .font(.storyborn(.mono(9, .medium)))
                    .tracking(StorybornTracking.labelWider)
                    .foregroundStyle(StorybornColors.slate)

                Text("“\(director.directorQuote)”")
                    .font(.storyborn(.serifItalic(13)))
                    .foregroundStyle(StorybornColors.ink)
                    .lineSpacing(2)
                    .lineLimit(2)
            }

            Spacer(minLength: 0)

            WaveformView(
                heights: [6, 14, 18, 10, 16, 8],
                barWidth: 2,
                spacing: 4,
                color: StorybornColors.vermilion
            )
            .frame(height: 22)
        }
        .padding(.horizontal, 16)
        .padding(.vertical, 14)
        .background(StorybornColors.slate.opacity(0.04))
        .overlay(
            RoundedRectangle(cornerRadius: 14, style: .continuous)
                .strokeBorder(StorybornColors.slate.opacity(0.14), lineWidth: 0.5)
        )
        .clipShape(RoundedRectangle(cornerRadius: 14, style: .continuous))
    }
}
