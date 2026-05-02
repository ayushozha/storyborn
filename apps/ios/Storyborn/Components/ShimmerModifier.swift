import SwiftUI

/// Diagonal violet shimmer that travels across a rectangle. Triggered for
/// panels in the `regenerating` phase.
struct ShimmerModifier: ViewModifier {
    @State private var offset: CGFloat = -1.1

    func body(content: Content) -> some View {
        content.overlay(
            GeometryReader { proxy in
                let width = proxy.size.width
                let bandWidth = width * 0.7
                LinearGradient(
                    stops: [
                        .init(color: .clear,                                location: 0.0),
                        .init(color: StorybornColors.violet.opacity(0.32), location: 0.5),
                        .init(color: .clear,                                location: 1.0)
                    ],
                    startPoint: .leading,
                    endPoint: .trailing
                )
                .frame(width: bandWidth)
                .rotationEffect(.degrees(-14))
                .offset(x: offset * width)
                .blendMode(.plusLighter)
                .onAppear {
                    withAnimation(StorybornMotion.shimmer) {
                        offset = 2.2
                    }
                }
                .allowsHitTesting(false)
            }
            .clipped()
            .allowsHitTesting(false)
        )
    }
}

extension View {
    func storybornShimmer() -> some View { modifier(ShimmerModifier()) }
}
