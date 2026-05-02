import SwiftUI
import UIKit

/// Typography roles for Storyborn. Each role resolves to a custom font when
/// installed; otherwise falls back to a sensible system font so the app
/// builds and runs without the Google Fonts files present.
enum StorybornFont {
    case display(CGFloat)        // DM Serif Display — hero headings
    case displayItalic(CGFloat)
    case serif(CGFloat)          // Fraunces 400 — body
    case serifItalic(CGFloat)    // Fraunces 300 italic — quotes, hint
    case serifMedium(CGFloat)
    case sans(CGFloat, Weight)   // Geist
    case mono(CGFloat, Weight)   // JetBrains Mono — labels, codes
    case korean(CGFloat)         // Noto Serif KR — accent glyphs

    enum Weight {
        case light, regular, medium, semibold
    }
}

extension Font {
    static func storyborn(_ role: StorybornFont) -> Font {
        switch role {
        case .display(let size):
            return Font.custom("DMSerifDisplay-Regular", size: size, relativeTo: .largeTitle)
                .fallback(.system(size: size, weight: .regular, design: .serif))
        case .displayItalic(let size):
            return Font.custom("DMSerifDisplay-Italic", size: size, relativeTo: .largeTitle)
                .fallback(.system(size: size, weight: .regular, design: .serif).italic())
        case .serif(let size):
            return Font.custom("Fraunces-Regular", size: size, relativeTo: .body)
                .fallback(.system(size: size, weight: .regular, design: .serif))
        case .serifItalic(let size):
            return Font.custom("Fraunces-LightItalic", size: size, relativeTo: .body)
                .fallback(.system(size: size, weight: .light, design: .serif).italic())
        case .serifMedium(let size):
            return Font.custom("Fraunces-Medium", size: size, relativeTo: .body)
                .fallback(.system(size: size, weight: .medium, design: .serif))
        case .sans(let size, let weight):
            let postscript: String = {
                switch weight {
                case .light:    return "Geist-Light"
                case .regular:  return "Geist-Regular"
                case .medium:   return "Geist-Medium"
                case .semibold: return "Geist-SemiBold"
                }
            }()
            return Font.custom(postscript, size: size, relativeTo: .body)
                .fallback(.system(size: size, weight: weight.systemWeight, design: .default))
        case .mono(let size, let weight):
            let postscript = weight == .medium ? "JetBrainsMono-Medium" : "JetBrainsMono-Regular"
            return Font.custom(postscript, size: size, relativeTo: .caption)
                .fallback(.system(size: size, weight: weight.systemWeight, design: .monospaced))
        case .korean(let size):
            return Font.custom("NotoSerifKR-Regular", size: size, relativeTo: .body)
                .fallback(.system(size: size, weight: .regular, design: .serif))
        }
    }
}

private extension StorybornFont.Weight {
    var systemWeight: Font.Weight {
        switch self {
        case .light:    return .light
        case .regular:  return .regular
        case .medium:   return .medium
        case .semibold: return .semibold
        }
    }
}

private extension Font {
    /// `Font.custom` returns the system font when a face isn't registered, so
    /// this helper just returns `self` — kept here as a hook for future
    /// runtime-registration checks if we ever need them.
    func fallback(_ system: Font) -> Font { self }
}

/// Tracks the letterspacing values used in the design.
enum StorybornTracking {
    static let labelTight: CGFloat   = 0.6   // ~0.06em on 10px
    static let label: CGFloat        = 1.0   // ~0.10em on 10px
    static let labelWide: CGFloat    = 1.8   // ~0.18em on 10px
    static let labelWider: CGFloat   = 2.0   // ~0.20em on 10px
    static let labelWidest: CGFloat  = 2.2   // ~0.22em on 10px
    static let chrome: CGFloat       = 3.2   // ~0.32em on 10px
    static let displayTight: CGFloat = -1.0
}
