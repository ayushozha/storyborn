import SwiftUI

/// Slate-tinted card showing the live retcon: what the canon used to say,
/// what it says now, and which artifacts are syncing.
struct CanonRetconBlock: View {
    let retcon: CanonRetcon

    @State private var spin: Double = 0

    private var timestampFormatted: String {
        let total = Int(retcon.timestamp)
        return String(format: "%d:%02d", total / 60, total % 60)
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack(spacing: 8) {
                Image(systemName: "sparkles")
                    .font(.system(size: 12))
                    .foregroundStyle(StorybornColors.slate)
                Text("CANON RETCON · \(timestampFormatted)")
                    .font(.storyborn(.mono(9, .medium)))
                    .tracking(StorybornTracking.labelWidest)
                    .foregroundStyle(StorybornColors.slate)
            }

            VStack(alignment: .leading, spacing: 4) {
                Text(retcon.from)
                    .font(.storyborn(.display(17)))
                    .foregroundStyle(StorybornColors.inkMute.opacity(0.4))
                    .strikethrough(true, color: StorybornColors.inkMute.opacity(0.4))

                Text("↳ \(retcon.to)")
                    .font(.storyborn(.displayItalic(17)))
                    .foregroundStyle(StorybornColors.slate)
            }

            HStack(spacing: 10) {
                Text("SYNCING")
                    .font(.storyborn(.mono(9, .regular)))
                    .tracking(StorybornTracking.labelTight)
                    .foregroundStyle(StorybornColors.dust)

                ForEach(Array(retcon.syncing.enumerated()), id: \.offset) { index, item in
                    HStack(spacing: 4) {
                        Image(systemName: "arrow.triangle.2.circlepath")
                            .font(.system(size: 9))
                            .rotationEffect(.degrees(spin))
                        Text(item)
                            .font(.storyborn(.mono(9, .regular)))
                            .tracking(StorybornTracking.labelTight)
                    }
                    .foregroundStyle(StorybornColors.slate)

                    if index < retcon.syncing.count - 1 {
                        Text("·").foregroundStyle(StorybornColors.dustLight)
                    }
                }
            }
            .onAppear {
                withAnimation(StorybornMotion.spinSlow) { spin = 360 }
            }
        }
        .padding(.horizontal, 20)
        .padding(.vertical, 18)
        .background(
            LinearGradient(
                colors: [StorybornColors.slate.opacity(0.06), StorybornColors.slate.opacity(0.02)],
                startPoint: .topLeading,
                endPoint: .bottomTrailing
            )
        )
        .overlay(
            RoundedRectangle(cornerRadius: 4, style: .continuous)
                .strokeBorder(StorybornColors.slate.opacity(0.18), lineWidth: 0.5)
        )
        .overlay(alignment: .leading) {
            Rectangle()
                .fill(StorybornColors.slate)
                .frame(width: 2)
        }
        .clipShape(RoundedRectangle(cornerRadius: 4, style: .continuous))
    }
}
