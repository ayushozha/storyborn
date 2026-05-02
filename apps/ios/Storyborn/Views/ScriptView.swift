import SwiftUI

/// Body script with an inline retcon highlight (slate-tinted, italic) and a
/// blinking cursor at the end while the director is still narrating.
struct ScriptView: View {
    let block: ScriptBlock

    var body: some View {
        let prefix = Text(block.prefix)
            .font(.storyborn(.serif(16)))
            .foregroundColor(StorybornColors.ink)

        if let highlight = block.retconHighlight {
            HStack(alignment: .lastTextBaseline, spacing: 0) {
                (prefix + retconText(highlight))
                    .lineSpacing(6)
                if block.trailingCursor {
                    BlinkingCursor(height: 14, width: 5, color: StorybornColors.slate)
                        .padding(.leading, 3)
                        .padding(.bottom, 1)
                }
                Spacer(minLength: 0)
            }
        } else {
            HStack(alignment: .lastTextBaseline, spacing: 0) {
                prefix.lineSpacing(6)
                if block.trailingCursor {
                    BlinkingCursor(height: 14, width: 5, color: StorybornColors.slate)
                        .padding(.leading, 3)
                        .padding(.bottom, 1)
                }
                Spacer(minLength: 0)
            }
        }
    }

    private func retconText(_ s: String) -> Text {
        Text(" \(s)")
            .font(.storyborn(.serifItalic(16)))
            .foregroundColor(StorybornColors.slate)
            .underline(true, color: StorybornColors.slate.opacity(0.4))
            .baselineOffset(0)
    }
}
