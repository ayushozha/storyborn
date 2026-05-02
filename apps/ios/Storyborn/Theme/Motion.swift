import SwiftUI

enum StorybornMotion {
    static let breathe   = Animation.easeInOut(duration: 4.5).repeatForever(autoreverses: true)
    static let pulseSoft = Animation.easeInOut(duration: 1.6).repeatForever(autoreverses: true)
    static let waveBar   = Animation.easeInOut(duration: 1.1).repeatForever(autoreverses: true)
    static let blink     = Animation.linear(duration: 1.0).repeatForever(autoreverses: false)
    static let float     = Animation.easeInOut(duration: 5.0).repeatForever(autoreverses: true)
    static let shimmer   = Animation.easeInOut(duration: 3.0).repeatForever(autoreverses: false)
    static let spinSlow  = Animation.linear(duration: 3.0).repeatForever(autoreverses: false)

    static let fadeUp    = Animation.timingCurve(0.2, 0.8, 0.2, 1.0, duration: 0.9)
    static let chipPress = Animation.timingCurve(0.2, 0.8, 0.2, 1.0, duration: 0.3)
}
