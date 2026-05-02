# Storyborn iOS

Native SwiftUI app — voice-first manhwa director. Pocket-sized.

## Quick start

```bash
brew install xcodegen        # one-time, if not installed
cd apps/ios
xcodegen                     # generates Storyborn.xcodeproj from project.yml
open Storyborn.xcodeproj     # then Cmd+R in Xcode
```

Target: iOS 17.0+ (uses `@Observable`, modern SwiftUI, and Symbol-Effect APIs).
Tested on iPhone 15 Pro simulator.

## Fonts

The design uses five custom typefaces. Download them from Google Fonts and drop
the `.ttf` files into `Storyborn/Resources/Fonts/`. The app falls back to system
fonts if a face is missing, so it builds and runs without them — but the
typography is core to the brand, so install for the real look.

| Family            | Weights / styles needed             | Source |
| ----------------- | ----------------------------------- | ------ |
| DM Serif Display  | Regular, Italic                     | https://fonts.google.com/specimen/DM+Serif+Display |
| Fraunces          | 300, 400, 500 + italics             | https://fonts.google.com/specimen/Fraunces |
| Geist             | 300, 400, 500, 600                  | https://fonts.google.com/specimen/Geist |
| JetBrains Mono    | 400, 500                            | https://fonts.google.com/specimen/JetBrains+Mono |
| Noto Serif KR     | 400, 500                            | https://fonts.google.com/specimen/Noto+Serif+KR |

After dropping in the files, rerun `xcodegen` so they're added to the bundle,
and confirm `UIAppFonts` in `Info.plist` lists each filename.

## Project structure

```
Storyborn/
├── StorybornApp.swift              app entry
├── ContentView.swift               root layout (status, nav, scroll, mic bar)
├── Info.plist
├── Assets.xcassets/                AppIcon, AccentColor
├── Theme/
│   ├── Colors.swift                paper / ink / vermilion / slate / violet
│   ├── Typography.swift            font roles, sizes
│   └── Motion.swift                breathe, shimmer, blink, float curves
├── Models/
│   └── Story.swift                 Scene, Beat, Panel, Character, CanonRetcon
├── State/
│   └── DirectorState.swift         @Observable, listening / regen / time
├── Views/
│   ├── NavBar.swift
│   ├── DirectorPresenceStrip.swift
│   ├── SceneHeader.swift
│   ├── BeatHeader.swift
│   ├── PanelView.swift             alley scene composed in SwiftUI shapes
│   ├── ScriptView.swift            serif body + retcon highlight + cursor
│   ├── DialogueBlock.swift
│   ├── CanonRetconBlock.swift
│   ├── NextBeatChips.swift
│   └── MicBar.swift
└── Components/
    ├── WaveformView.swift          animated bars
    ├── DirectorAvatarView.swift    violet face dot
    ├── ShimmerModifier.swift       diagonal shimmer overlay
    └── BlinkingCursor.swift
```

## Wiring to backend

This first cut is a UI shell with mock data in `Models/Story.swift`. Real-time
voice + panel generation lives in `apps/voice/` and `packages/providers/`.
Integration points are marked `// TODO: wire to apps/voice` in the views.

## Design source of truth

See [`/iosdesign.md`](../../iosdesign.md) at the repo root.
