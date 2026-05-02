import SwiftUI

struct DialogueBlock: View {
    let line: DialogueLine

    var body: some View {
        HStack(alignment: .top, spacing: 0) {
            Rectangle()
                .fill(StorybornColors.slate.opacity(0.35))
                .frame(width: 2)

            VStack(alignment: .leading, spacing: 6) {
                HStack(alignment: .firstTextBaseline, spacing: 8) {
                    Text(line.character)
                        .font(.storyborn(.mono(10, .medium)))
                        .tracking(StorybornTracking.labelWidest)
                        .foregroundStyle(StorybornColors.ink)

                    if let direction = line.direction {
                        Text("(\(direction))")
                            .font(.storyborn(.serifItalic(11)))
                            .foregroundStyle(StorybornColors.dust)
                    }
                }

                Text("“\(line.line)”")
                    .font(.storyborn(.serifItalic(16)))
                    .foregroundStyle(StorybornColors.ink)
                    .lineSpacing(4)
            }
            .padding(.leading, 16)
        }
    }
}
