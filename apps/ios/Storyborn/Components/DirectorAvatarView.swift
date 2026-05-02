import SwiftUI

/// The Director's avatar dot — a violet face with two lit eyes.
/// Mirrors the SVG `DirectorMini` from the web landing.
struct DirectorAvatarView: View {
    var size: CGFloat = 32

    var body: some View {
        ZStack {
            Circle().fill(StorybornColors.directorFace)

            Ellipse()
                .fill(StorybornColors.panelDark1)
                .frame(width: size * 0.56, height: size * 0.31)
                .offset(y: size * 0.34)

            Circle()
                .fill(StorybornColors.panelDark1)
                .frame(width: size * 0.375, height: size * 0.375)
                .offset(y: -size * 0.06)

            HStack(spacing: size * 0.125) {
                Circle()
                    .fill(StorybornColors.violet)
                    .frame(width: max(size * 0.044, 1.4), height: max(size * 0.044, 1.4))
                Circle()
                    .fill(StorybornColors.violet)
                    .frame(width: max(size * 0.044, 1.4), height: max(size * 0.044, 1.4))
            }
            .offset(y: -size * 0.094)
        }
        .frame(width: size, height: size)
        .overlay(
            Circle()
                .stroke(StorybornColors.violet.opacity(0.4), lineWidth: 0.5)
        )
        .shadow(color: StorybornColors.slate.opacity(0.18), radius: 7)
        .clipShape(Circle())
    }
}
