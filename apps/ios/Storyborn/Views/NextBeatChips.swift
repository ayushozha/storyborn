import SwiftUI

struct NextBeatChips: View {
    let chips: [NextBeatChip]
    var onSelect: (NextBeatChip) -> Void = { _ in }

    var body: some View {
        VStack(alignment: .leading, spacing: 12) {
            HStack(spacing: 8) {
                Image(systemName: "plus")
                    .font(.system(size: 12))
                    .foregroundStyle(StorybornColors.inkMute)
                Text("NEXT BEAT")
                    .font(.storyborn(.mono(9, .medium)))
                    .tracking(StorybornTracking.labelWidest)
                    .foregroundStyle(StorybornColors.inkMute)
            }

            FlowChips(chips: chips, onSelect: onSelect)
        }
    }
}

private struct FlowChips: View {
    let chips: [NextBeatChip]
    let onSelect: (NextBeatChip) -> Void

    var body: some View {
        // Hackathon scope: a single horizontal row works for the canonical
        // 3-chip layout. Wraps on smaller widths via `LazyVHGrid` is overkill.
        HStack(spacing: 6) {
            ForEach(chips) { chip in
                Button { onSelect(chip) } label: {
                    Text(chip.label)
                        .font(.storyborn(.serif(12)))
                        .foregroundStyle(chip.style == .primary ? StorybornColors.paper : StorybornColors.inkSoft)
                        .padding(.horizontal, 13)
                        .padding(.vertical, 6)
                        .background(chip.style == .primary ? StorybornColors.ink : Color.clear)
                        .overlay(
                            Capsule().strokeBorder(
                                chip.style == .primary
                                    ? StorybornColors.ink
                                    : StorybornColors.ink.opacity(0.15),
                                lineWidth: 0.5
                            )
                        )
                        .clipShape(Capsule())
                }
                .buttonStyle(.plain)
            }
            Spacer(minLength: 0)
        }
    }
}
