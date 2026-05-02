import SwiftUI

/// The illustrated story panel — alley scene with two silhouettes, rim light,
/// rain streaks, corner ticks, and a violet shimmer when regenerating.
/// Matches the SVG from the web landing, drawn natively with SwiftUI shapes.
struct PanelView: View {
    let panel: Panel

    var body: some View {
        GeometryReader { proxy in
            let w = proxy.size.width
            let h = proxy.size.height

            ZStack {
                LinearGradient(
                    colors: [StorybornColors.panelSky1, StorybornColors.panelSky2],
                    startPoint: .top,
                    endPoint: .bottom
                )

                Color(.sRGB, red: 0.616, green: 0.482, blue: 1.0, opacity: 0.05)

                RadialGradient(
                    colors: [StorybornColors.violet.opacity(0.18), StorybornColors.violet.opacity(0)],
                    center: .init(x: 0.5, y: 1.0),
                    startRadius: 0,
                    endRadius: w * 0.7
                )

                RainStreaks(width: w, height: h)
                AlleyWalls(width: w, height: h)
                FloorReflection(width: w, height: h)
                DistantSigns(width: w, height: h)
                KaiSilhouette(width: w, height: h)
                SeraphinaHooded(width: w, height: h)
                CornerTicks(width: w, height: h)
            }
            .overlay(alignment: .topTrailing) { regenBadge.padding(10) }
            .overlay(alignment: .bottomLeading) {
                Text("PNL · \(String(format: "%02d", panel.panelNumber))")
                    .font(.storyborn(.mono(8, .medium)))
                    .tracking(StorybornTracking.labelWidest)
                    .foregroundStyle(StorybornColors.paper.opacity(0.55))
                    .padding(.leading, 12)
                    .padding(.bottom, 10)
            }
        }
        .aspectRatio(16.0 / 11.0, contentMode: .fit)
        .clipShape(RoundedRectangle(cornerRadius: 4, style: .continuous))
        .background(
            RoundedRectangle(cornerRadius: 4, style: .continuous)
                .fill(StorybornColors.panelSky1)
        )
        .overlay(
            RoundedRectangle(cornerRadius: 4, style: .continuous)
                .strokeBorder(StorybornColors.ink.opacity(0.10), lineWidth: 0.5)
        )
        .shadow(color: Color.black.opacity(0.12), radius: 24, x: 0, y: 24)
        .modifier(ConditionalShimmer(active: panel.phase == .regenerating))
    }

    @ViewBuilder
    private var regenBadge: some View {
        if panel.phase == .regenerating {
            HStack(spacing: 6) {
                Circle()
                    .fill(StorybornColors.violet)
                    .frame(width: 4, height: 4)
                    .modifier(PulseSoft())
                Text("REGEN")
                    .font(.storyborn(.mono(8, .medium)))
                    .tracking(StorybornTracking.labelWider)
                    .foregroundStyle(StorybornColors.violetSoft)
            }
            .padding(.horizontal, 9)
            .padding(.vertical, 4)
            .background(.black.opacity(0.7))
            .overlay(
                Capsule().strokeBorder(StorybornColors.violet.opacity(0.5), lineWidth: 0.5)
            )
            .clipShape(Capsule())
        }
    }
}

private struct ConditionalShimmer: ViewModifier {
    let active: Bool
    func body(content: Content) -> some View {
        if active { content.storybornShimmer() } else { content }
    }
}

private struct PulseSoft: ViewModifier {
    @State private var opaque = true
    func body(content: Content) -> some View {
        content
            .opacity(opaque ? 1.0 : 0.55)
            .animation(StorybornMotion.pulseSoft, value: opaque)
            .onAppear { opaque = false }
    }
}

// MARK: - Scene composition

private struct RainStreaks: View {
    let width: CGFloat
    let height: CGFloat
    private let xs: [CGFloat] = [60, 160, 280, 380, 500, 620, 720]

    var body: some View {
        Canvas { ctx, _ in
            for x in xs {
                let nx = (x / 800.0) * width
                var path = Path()
                path.move(to: CGPoint(x: nx, y: -10))
                path.addLine(to: CGPoint(x: nx - (25.0 / 800.0) * width, y: (120.0 / 550.0) * height))
                ctx.stroke(
                    path,
                    with: .color(StorybornColors.violet.opacity(0.2)),
                    lineWidth: 0.7
                )
            }
        }
    }
}

private struct AlleyWalls: View {
    let width: CGFloat
    let height: CGFloat
    var body: some View {
        Canvas { ctx, _ in
            let sx: (CGFloat) -> CGFloat = { $0 / 800.0 * width }
            let sy: (CGFloat) -> CGFloat = { $0 / 550.0 * height }

            var left = Path()
            left.move(to: CGPoint(x: sx(0),   y: sy(180)))
            left.addLine(to: CGPoint(x: sx(240), y: sy(230)))
            left.addLine(to: CGPoint(x: sx(240), y: sy(550)))
            left.addLine(to: CGPoint(x: sx(0),   y: sy(550)))
            left.closeSubpath()
            ctx.fill(left, with: .color(StorybornColors.panelDark1))

            var right = Path()
            right.move(to: CGPoint(x: sx(800), y: sy(180)))
            right.addLine(to: CGPoint(x: sx(560), y: sy(230)))
            right.addLine(to: CGPoint(x: sx(560), y: sy(550)))
            right.addLine(to: CGPoint(x: sx(800), y: sy(550)))
            right.closeSubpath()
            ctx.fill(right, with: .color(StorybornColors.panelDark1))
        }
    }
}

private struct FloorReflection: View {
    let width: CGFloat
    let height: CGFloat
    var body: some View {
        ZStack {
            VStack {
                Spacer()
                Rectangle()
                    .fill(StorybornColors.panelDark2)
                    .frame(height: (80.0 / 550.0) * height)
            }
            VStack {
                Spacer()
                Ellipse()
                    .fill(StorybornColors.violet.opacity(0.15))
                    .frame(width: (700.0 / 800.0) * width, height: (28.0 / 550.0) * height)
                    .padding(.bottom, (40.0 / 550.0) * height)
            }
        }
    }
}

private struct DistantSigns: View {
    let width: CGFloat
    let height: CGFloat
    var body: some View {
        Canvas { ctx, _ in
            let sx: (CGFloat) -> CGFloat = { $0 / 800.0 * width }
            let sy: (CGFloat) -> CGFloat = { $0 / 550.0 * height }
            ctx.fill(
                Path(CGRect(x: sx(280), y: sy(280), width: max(sx(2), 1.5), height: sy(60))),
                with: .color(StorybornColors.violet.opacity(0.4))
            )
            ctx.fill(
                Path(CGRect(x: sx(510), y: sy(270), width: max(sx(2), 1.5), height: sy(80))),
                with: .color(StorybornColors.violet.opacity(0.4))
            )
        }
    }
}

private struct KaiSilhouette: View {
    let width: CGFloat
    let height: CGFloat

    var body: some View {
        let originX = (220.0 / 800.0) * width
        let originY = (230.0 / 550.0) * height
        let scaleX = width / 800.0
        let scaleY = height / 550.0

        ZStack(alignment: .topLeading) {
            LinearGradient(
                colors: [StorybornColors.violet.opacity(0.7 * 0.4), StorybornColors.violet.opacity(0)],
                startPoint: .leading,
                endPoint: .trailing
            )
            .frame(width: 120 * scaleX, height: 240 * scaleY)
            .offset(x: -10 * scaleX, y: -10 * scaleY)
            .opacity(0.55)

            silhouette(scaleX: scaleX, scaleY: scaleY)
                .opacity(0.55)
        }
        .position(x: originX + (50 * scaleX), y: originY + (130 * scaleY))
    }

    @ViewBuilder
    private func silhouette(scaleX: CGFloat, scaleY: CGFloat) -> some View {
        Canvas { ctx, _ in
            // body
            var body = Path()
            body.move(to: CGPoint(x: 30 * scaleX, y: 240 * scaleY))
            body.addLine(to: CGPoint(x: 30 * scaleX, y: 110 * scaleY))
            body.addQuadCurve(
                to: CGPoint(x: 70 * scaleX, y: 60 * scaleY),
                control: CGPoint(x: 30 * scaleX, y: 60 * scaleY)
            )
            body.addQuadCurve(
                to: CGPoint(x: 110 * scaleX, y: 110 * scaleY),
                control: CGPoint(x: 110 * scaleX, y: 60 * scaleY)
            )
            body.addLine(to: CGPoint(x: 110 * scaleX, y: 240 * scaleY))
            body.closeSubpath()
            ctx.fill(body, with: .color(.black))

            // hood
            var hood = Path()
            hood.move(to: CGPoint(x: 25 * scaleX, y: 130 * scaleY))
            hood.addQuadCurve(
                to: CGPoint(x: 70 * scaleX, y: 30 * scaleY),
                control: CGPoint(x: 25 * scaleX, y: 50 * scaleY)
            )
            hood.addQuadCurve(
                to: CGPoint(x: 115 * scaleX, y: 130 * scaleY),
                control: CGPoint(x: 115 * scaleX, y: 50 * scaleY)
            )
            hood.addQuadCurve(
                to: CGPoint(x: 90 * scaleX, y: 105 * scaleY),
                control: CGPoint(x: 105 * scaleX, y: 110 * scaleY)
            )
            hood.addLine(to: CGPoint(x: 90 * scaleX, y: 140 * scaleY))
            hood.addLine(to: CGPoint(x: 50 * scaleX, y: 140 * scaleY))
            hood.addLine(to: CGPoint(x: 50 * scaleX, y: 105 * scaleY))
            hood.addQuadCurve(
                to: CGPoint(x: 25 * scaleX, y: 130 * scaleY),
                control: CGPoint(x: 35 * scaleX, y: 110 * scaleY)
            )
            hood.closeSubpath()
            ctx.fill(hood, with: .color(.black))

            // face shadow
            ctx.fill(
                Path(ellipseIn: CGRect(
                    x: (70 - 18) * scaleX, y: (92 - 22) * scaleY,
                    width: 36 * scaleX, height: 44 * scaleY
                )),
                with: .color(StorybornColors.panelDark1)
            )
        }
        .frame(width: 130 * scaleX, height: 250 * scaleY)
    }
}

private struct SeraphinaHooded: View {
    let width: CGFloat
    let height: CGFloat

    var body: some View {
        let originX = (490.0 / 800.0) * width
        let originY = (200.0 / 550.0) * height
        let scaleX = width / 800.0
        let scaleY = height / 550.0

        ZStack(alignment: .topLeading) {
            LinearGradient(
                colors: [StorybornColors.violet.opacity(0), StorybornColors.violet.opacity(0.7)],
                startPoint: .leading,
                endPoint: .trailing
            )
            .frame(width: 135 * scaleX, height: 280 * scaleY)
            .opacity(0.55)
            .offset(x: -10 * scaleX, y: -15 * scaleY)

            silhouette(scaleX: scaleX, scaleY: scaleY)

            // glowing eye
            Circle()
                .fill(StorybornColors.violet.opacity(0.95))
                .frame(width: 2.8 * scaleX, height: 2.8 * scaleY)
                .position(x: 91 * scaleX, y: 106 * scaleY)

            // rim line down the side
            Path { path in
                path.move(to: CGPoint(x: 35 * scaleX, y: 270 * scaleY))
                path.addLine(to: CGPoint(x: 35 * scaleX, y: 130 * scaleY))
                path.addQuadCurve(
                    to: CGPoint(x: 60 * scaleX, y: 50 * scaleY),
                    control: CGPoint(x: 35 * scaleX, y: 70 * scaleY)
                )
            }
            .stroke(StorybornColors.violet.opacity(0.7), lineWidth: 1)
        }
        .position(x: originX + (60 * scaleX), y: originY + (140 * scaleY))
    }

    @ViewBuilder
    private func silhouette(scaleX: CGFloat, scaleY: CGFloat) -> some View {
        Canvas { ctx, _ in
            var body = Path()
            body.move(to: CGPoint(x: 35 * scaleX, y: 270 * scaleY))
            body.addLine(to: CGPoint(x: 35 * scaleX, y: 130 * scaleY))
            body.addQuadCurve(
                to: CGPoint(x: 85 * scaleX, y: 70 * scaleY),
                control: CGPoint(x: 35 * scaleX, y: 70 * scaleY)
            )
            body.addQuadCurve(
                to: CGPoint(x: 135 * scaleX, y: 130 * scaleY),
                control: CGPoint(x: 135 * scaleX, y: 70 * scaleY)
            )
            body.addLine(to: CGPoint(x: 135 * scaleX, y: 270 * scaleY))
            body.closeSubpath()
            ctx.fill(body, with: .color(.black))

            var hood = Path()
            hood.move(to: CGPoint(x: 28 * scaleX, y: 145 * scaleY))
            hood.addQuadCurve(
                to: CGPoint(x: 85 * scaleX, y: 38 * scaleY),
                control: CGPoint(x: 28 * scaleX, y: 55 * scaleY)
            )
            hood.addQuadCurve(
                to: CGPoint(x: 142 * scaleX, y: 145 * scaleY),
                control: CGPoint(x: 142 * scaleX, y: 55 * scaleY)
            )
            hood.addQuadCurve(
                to: CGPoint(x: 117 * scaleX, y: 118 * scaleY),
                control: CGPoint(x: 130 * scaleX, y: 122 * scaleY)
            )
            hood.addLine(to: CGPoint(x: 117 * scaleX, y: 152 * scaleY))
            hood.addLine(to: CGPoint(x: 53 * scaleX, y: 152 * scaleY))
            hood.addLine(to: CGPoint(x: 53 * scaleX, y: 118 * scaleY))
            hood.addQuadCurve(
                to: CGPoint(x: 28 * scaleX, y: 145 * scaleY),
                control: CGPoint(x: 38 * scaleX, y: 122 * scaleY)
            )
            hood.closeSubpath()
            ctx.fill(hood, with: .color(.black))

            ctx.fill(
                Path(ellipseIn: CGRect(
                    x: (85 - 22) * scaleX, y: (108 - 26) * scaleY,
                    width: 44 * scaleX, height: 52 * scaleY
                )),
                with: .color(StorybornColors.panelDark1)
            )
        }
        .frame(width: 145 * scaleX, height: 290 * scaleY)
    }
}

private struct CornerTicks: View {
    let width: CGFloat
    let height: CGFloat

    var body: some View {
        Canvas { ctx, _ in
            let color = GraphicsContext.Shading.color(StorybornColors.violet.opacity(0.4))
            let positions: [(x: CGFloat, y: CGFloat, hFlip: Bool, vFlip: Bool)] = [
                (20, 20, false, false),
                (width - 34, 20, true, false),
                (20, height - 34, false, true),
                (width - 34, height - 34, true, true)
            ]
            for (x, y, hFlip, vFlip) in positions {
                let hx = hFlip ? x + 13 : x
                let vy = vFlip ? y + 13 : y
                ctx.fill(Path(CGRect(x: hx, y: vy, width: 14, height: 1)), with: color)
                ctx.fill(Path(CGRect(x: hx, y: vy, width: 1, height: 14)), with: color)
            }
        }
    }
}
