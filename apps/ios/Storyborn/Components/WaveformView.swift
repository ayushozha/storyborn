import SwiftUI

/// Animated bar waveform — used in the dynamic island and the director strip.
struct WaveformView: View {
    let heights: [CGFloat]
    let barWidth: CGFloat
    let color: Color
    let spacing: CGFloat

    @State private var animating = false

    init(
        heights: [CGFloat],
        barWidth: CGFloat = 2,
        spacing: CGFloat = 1,
        color: Color = StorybornColors.vermilion
    ) {
        self.heights = heights
        self.barWidth = barWidth
        self.spacing = spacing
        self.color = color
    }

    var body: some View {
        HStack(alignment: .center, spacing: spacing) {
            ForEach(Array(heights.enumerated()), id: \.offset) { index, height in
                Capsule(style: .continuous)
                    .fill(color)
                    .frame(width: barWidth, height: height)
                    .scaleEffect(y: animating ? 1.0 : 0.3, anchor: .center)
                    .animation(
                        StorybornMotion.waveBar.delay(Double(index) * 0.1),
                        value: animating
                    )
            }
        }
        .onAppear { animating = true }
    }
}
