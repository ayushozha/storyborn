import SwiftUI

/// A typewriter cursor that hard-blinks on a 1s cycle (50% on / 50% off).
struct BlinkingCursor: View {
    var height: CGFloat = 14
    var width: CGFloat = 5
    var color: Color = StorybornColors.slate

    @State private var visible = true

    var body: some View {
        Rectangle()
            .fill(color)
            .frame(width: width, height: height)
            .opacity(visible ? 1 : 0)
            .onAppear {
                Timer.scheduledTimer(withTimeInterval: 0.5, repeats: true) { _ in
                    visible.toggle()
                }
            }
    }
}
