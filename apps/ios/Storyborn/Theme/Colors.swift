import SwiftUI

enum StorybornColors {
    static let paper        = Color(red: 0.980, green: 0.937, blue: 0.855) // #FAEFDA
    static let paperWarm    = Color(red: 1.000, green: 0.910, blue: 0.800) // #FFE8CC
    static let paperWarmer  = Color(red: 0.957, green: 0.839, blue: 0.690) // #F4D6B0

    static let ink          = Color(red: 0.110, green: 0.094, blue: 0.078) // #1C1814
    static let inkSoft      = Color(red: 0.290, green: 0.243, blue: 0.196) // #4A3D31
    static let inkMute      = Color(red: 0.420, green: 0.369, blue: 0.310) // #6B5E4F

    static let dust         = Color(red: 0.659, green: 0.596, blue: 0.525) // #A89886
    static let dustLight    = Color(red: 0.761, green: 0.710, blue: 0.631) // #C2B5A1
    static let dustWarm     = Color(red: 0.541, green: 0.459, blue: 0.376) // #8A7560

    static let vermilion    = Color(red: 0.867, green: 0.247, blue: 0.102) // #DD3F1A
    static let slate        = Color(red: 0.165, green: 0.247, blue: 0.373) // #2A3F5F
    static let violet       = Color(red: 0.616, green: 0.482, blue: 1.000) // #9D7BFF
    static let violetSoft   = Color(red: 0.831, green: 0.773, blue: 1.000) // #D4C5FF
    static let live         = Color(red: 0.478, green: 0.890, blue: 0.627) // #7AE3A0

    static let panelSky1    = Color(red: 0.102, green: 0.071, blue: 0.188) // #1A1230
    static let panelSky2    = Color(red: 0.165, green: 0.102, blue: 0.251) // #2A1A40
    static let panelDark1   = Color(red: 0.039, green: 0.024, blue: 0.071) // #0A0612
    static let panelDark2   = Color(red: 0.024, green: 0.012, blue: 0.047) // #06030C

    static let paperGradient = LinearGradient(
        colors: [paperWarm, Color(red: 0.980, green: 0.878, blue: 0.753), paperWarmer],
        startPoint: .topLeading,
        endPoint: .bottomTrailing
    )

    static let directorFace = RadialGradient(
        colors: [Color(red: 0.227, green: 0.165, blue: 0.282), Color(red: 0.082, green: 0.063, blue: 0.118)],
        center: .init(x: 0.35, y: 0.35),
        startRadius: 0,
        endRadius: 32
    )
}
