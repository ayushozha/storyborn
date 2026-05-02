import SwiftUI

struct BeatHeader: View {
    let beat: Beat

    private var timestampFormatted: String {
        let total = Int(beat.timestamp)
        return String(format: "%d:%02d", total / 60, total % 60)
    }

    private var statusBadge: String? {
        switch beat.status {
        case .draft:         return "DRAFT"
        case .regenerating:  return "REGEN"
        case .revised:       return "REVISED"
        case .locked:        return nil
        }
    }

    var body: some View {
        VStack(alignment: .leading, spacing: 14) {
            HStack {
                HStack(spacing: 8) {
                    Text("BEAT \(String(format: "%02d", beat.number))")
                        .font(.storyborn(.mono(10, .medium)))
                        .tracking(StorybornTracking.label)
                        .foregroundStyle(StorybornColors.ink)

                    Circle()
                        .fill(StorybornColors.dust)
                        .frame(width: 3, height: 3)

                    Text(timestampFormatted)
                        .font(.storyborn(.mono(10, .regular)))
                        .tracking(StorybornTracking.labelTight)
                        .foregroundStyle(StorybornColors.inkMute)
                }

                Spacer()

                if let status = statusBadge {
                    Text(status)
                        .font(.storyborn(.mono(8, .medium)))
                        .tracking(StorybornTracking.labelWide)
                        .foregroundStyle(StorybornColors.slate)
                        .padding(.horizontal, 9)
                        .padding(.vertical, 3)
                        .background(StorybornColors.slate.opacity(0.10))
                        .overlay(
                            Capsule().strokeBorder(StorybornColors.slate.opacity(0.30), lineWidth: 0.5)
                        )
                        .clipShape(Capsule())
                }
            }

            Text(beat.sluglineDescription)
                .font(.storyborn(.mono(10, .medium)))
                .tracking(StorybornTracking.labelWider)
                .foregroundStyle(StorybornColors.inkMute)
        }
    }
}
