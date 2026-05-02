# Storyborn — iOS Design Spec

> **Direct a manhwa, by speaking.**
> A pocket-sized, voice-first cinematic world engine. The Director listens, the
> panels render, the canon updates live.

This is the source of truth for the iOS design system. It governs both the
native SwiftUI app at [`apps/ios/`](apps/ios/) and the web landing page at
[`apps/web/app/ios-landing/page.tsx`](apps/web/app/ios-landing/page.tsx),
which renders at `storyborn.com/ios`.

---

## 1. Design intent

The product is a **director's chair** for manhwa, not a panel editor. The user
does not push buttons to assemble a story; they **speak** a beat and the
Director answers. Three values steer every visual decision:

| Value         | Implication                                                          |
| ------------- | -------------------------------------------------------------------- |
| **Cinematic** | Dark violet illustrated panels carry the weight, not the chrome.     |
| **Literary**  | Serif body type. Italic asides. Retcon highlights read like edits.   |
| **Live**      | Waveforms, pulsing dots, blinking cursors, shimmer when AI thinks.   |

The aesthetic is **paper × neon** — warm cream paper with vermilion ink
accents, broken open by violet panels that look like cinema windows cut into
the page. Korean glyphs (`場`, `第二場`, `話`, `聲`, `典`) appear as accent
ornaments — cultural marker for the manhwa medium without leaning on cliché.

---

## 2. Color tokens

| Role             | Hex        | Swift                              | Use                                            |
| ---------------- | ---------- | ---------------------------------- | ---------------------------------------------- |
| `paper`          | `#FAEFDA`  | `StorybornColors.paper`            | App background, mic-bar fade base              |
| `paperWarm`      | `#FFE8CC`  | `StorybornColors.paperWarm`        | Web landing gradient stop 1                    |
| `paperWarmer`    | `#F4D6B0`  | `StorybornColors.paperWarmer`      | Web landing gradient stop 3                    |
| `ink`            | `#1C1814`  | `StorybornColors.ink`              | Primary text, primary chip, home indicator     |
| `inkSoft`        | `#4A3D31`  | `StorybornColors.inkSoft`          | Chip body label                                |
| `inkMute`        | `#6B5E4F`  | `StorybornColors.inkMute`          | Secondary text, slugline, "NEXT BEAT"          |
| `dust`           | `#A89886`  | `StorybornColors.dust`             | Tertiary labels, scene index                   |
| `dustLight`      | `#C2B5A1`  | `StorybornColors.dustLight`        | Separators (`·`)                               |
| `dustWarm`       | `#8A7560`  | `StorybornColors.dustWarm`         | "STORYBORN — FOR iOS" eyebrow                  |
| `vermilion`      | `#DD3F1A`  | `StorybornColors.vermilion`        | Brand accent, mic FAB idle, Korean glyphs      |
| `slate`          | `#2A3F5F`  | `StorybornColors.slate`            | Director / canon retcon system color           |
| `violet`         | `#9D7BFF`  | `StorybornColors.violet`           | Panel-world accent, regen state, eye glow      |
| `violetSoft`     | `#D4C5FF`  | `StorybornColors.violetSoft`       | "REGEN" label text                             |
| `live`           | `#7AE3A0`  | `StorybornColors.live`             | Dynamic island timer dot                       |
| `panelSky1`      | `#1A1230`  | `StorybornColors.panelSky1`        | Panel sky gradient (top)                       |
| `panelSky2`      | `#2A1A40`  | `StorybornColors.panelSky2`        | Panel sky gradient (bottom)                    |
| `panelDark1`     | `#0A0612`  | `StorybornColors.panelDark1`       | Alley walls, face shadows                      |
| `panelDark2`     | `#06030C`  | `StorybornColors.panelDark2`       | Floor reflection                               |

**Semantic system colors:**
- **Brand / action:** vermilion. Mic FAB, Korean glyphs, brand eyebrow.
- **Director / canon:** slate. The Director's voice, retcon edits, presence
  strip — anything that represents AI authority.
- **Panel-world / regen:** violet. The illustrated world, regenerating state,
  shimmer overlays. Never used in UI chrome outside the panel ecosystem.

---

## 3. Typography

Five families, each with a clear role. All files in `apps/ios/Fonts/` ship via
`UIAppFonts` in `Info.plist`; missing faces fall back to the closest system
font so the app builds and runs without the TTFs present.

| Family             | Role                  | Where used                                        |
| ------------------ | --------------------- | ------------------------------------------------- |
| **DM Serif Display** | Hero / display      | Marketing H1, scene title, "Storyborn" wordmark, retcon from/to |
| **Fraunces**         | Body serif          | Script body (400), dialogue lines (300 italic), chip labels |
| **Geist**            | Sans (chrome)       | Status bar 9:41, "STORYBORN — FOR iOS" eyebrow    |
| **JetBrains Mono**   | Labels & codes      | "BEAT 03", "0:51", "CANON RETCON", scene metadata, "REGEN" |
| **Noto Serif KR**    | Korean glyphs       | `場`, `第二場`, `話`, `聲`, `典` accent ornaments  |

**Roles map (Swift):**
- `.display(38)` — scene title
- `.display(64)` — marketing H1 (web only)
- `.serif(16)` — script body
- `.serifItalic(16)` — dialogue lines, retcon highlight
- `.serifItalic(13)` — director quote
- `.mono(8, .medium)` — "REVISED", "REGEN", panel number
- `.mono(9–10, .medium)` — section eyebrows, slugline
- `.korean(16)` — `第二場`, `場` glyphs

**Tracking** (`StorybornTracking`):
- `labelTight` 0.6 — timestamps
- `label` 1.0 — beat number
- `labelWide` 1.8 — "REVISED"
- `labelWider` 2.0 — slugline, EP/SCENE
- `labelWidest` 2.2 — "CANON RETCON", scene index, panel number
- `chrome` 3.2 — eyebrow ("STORYBORN — FOR iOS")
- `displayTight` -1.0 — display headlines

---

## 4. Layout anatomy

The screen is **nine vertical regions**, top to bottom. The native app
omits regions 0 and 8 (drawn by iOS itself); the web landing page renders
them as part of the phone-frame mockup.

| #  | Region                    | Source                  |
| -- | ------------------------- | ----------------------- |
| 0  | iOS status bar (9:41 + dynamic island + signal) | OS / web mockup |
| 1  | Storyborn nav bar         | `NavBar.swift`          |
| 2  | Director presence strip   | `DirectorPresenceStrip.swift` |
| 3  | Scene header              | `SceneHeader.swift`     |
| 4  | Beat header (number + status + slugline) | `BeatHeader.swift` |
| 5  | Panel illustration        | `PanelView.swift`       |
| 6  | Script + dialogue         | `ScriptView.swift`, `DialogueBlock.swift` |
| 7  | Canon retcon block        | `CanonRetconBlock.swift` |
| 7b | Next-beat chips           | `NextBeatChips.swift`   |
| 8  | Mic bar (sticky) + home indicator | `MicBar.swift` |

Regions 1–7 are scrollable; region 8 is sticky to the bottom edge with a
paper-colored fade-up gradient.

---

## 5. Component catalog

### NavBar
Director avatar (32pt, breathes) + "Storyborn" wordmark + "EP 01 · SCENE 02"
mono caption + hamburger.

### DirectorPresenceStrip
Slate-tinted card. Eyebrow "DIRECTOR GEON · LIVE" + last spoken line in serif
italic + animated 6-bar waveform in vermilion.

### SceneHeader
`第二場` + "SCENE 02 · 3 / 8" + "The confession." in display serif (38pt).

### BeatHeader
Row 1: "BEAT 03" · "0:51" + "REVISED" pill (right-aligned).
Row 2: "EXT. NEON ALLEY — RAIN — NIGHT" mono caption.

### PanelView
16:11 illustrated scene composed in SwiftUI shapes:
- Violet sky gradient
- 7 rain streaks
- Two converging alley walls
- Floor + violet reflection ellipse
- Two distant glow signs
- Kai silhouette (left, 55% opacity, no eye glow)
- Seraphina silhouette (right, hooded, single violet eye glow, rim light)
- Four `[corner-tick]` brackets in violet

States:
- `idle` — static, no shimmer
- `regenerating` — shimmer overlay, "REGEN" pill (top-right)
- `locked` — static, no badge

### ScriptView
Body in Fraunces 16. The retcon clause (e.g. "His sister.") is wrapped in a
slate-tinted, underlined italic span. A blinking cursor follows when the
director is still narrating.

### DialogueBlock
2pt slate left border. Character name (mono, all-caps), optional `(direction)`
in italic dust, then the line in serif italic 16.

### CanonRetconBlock
Slate-bordered card. Eyebrow "CANON RETCON · 0:51" with sparkles icon. Then a
struck-through "from" line and an italic "↳ to" line. Below: "SYNCING" with
spinning glyphs next to each artifact (`PNL 03`, `PNL 07`, `CAST`).

### NextBeatChips
Eyebrow "NEXT BEAT" + plus icon. One primary pill ("Continue"), then secondary
outlined pills ("Add a twist", "Flashback").

### MicBar
Circle attach button (left) + capsule prompt field with italic placeholder +
mic FAB (right, 48pt). FAB is vermilion when idle, slate when listening, with
a soft float animation.

---

## 6. Motion system

| Animation     | Curve / duration                                           | Trigger                                  |
| ------------- | ---------------------------------------------------------- | ---------------------------------------- |
| **breathe**   | easeInOut 4.5s, repeats reversing, scale 1.00 ↔ 1.04       | Director avatar idle                     |
| **pulse-soft**| easeInOut 1.6s, opacity 1.0 ↔ 0.55                         | Live agent dots (timer, REGEN pill)      |
| **wave-bar**  | easeInOut 1.1s, scaleY 0.3 ↔ 1.0, staggered 0.1s per bar   | Waveforms (dynamic island, director strip) |
| **shimmer**   | easeInOut 3.0s, X offset -110% → 220% with -14° skew       | Panel `regenerating` state               |
| **blink**     | linear 1.0s, opacity step 50/50                            | Script trailing cursor                   |
| **float**     | easeInOut 5.0s, Y -4pt ↔ 0                                 | Mic FAB                                  |
| **spin-slow** | linear 3.0s, rotation 0° → 360°                            | Canon retcon syncing glyphs              |
| **fade-up**   | cubic 0.2/0.8/0.2/1.0, 0.9s, opacity + Y14pt → 0           | Phone-frame mount on web landing         |

All curves implemented in `Storyborn/Theme/Motion.swift`. Web equivalents are
keyframe rules in `apps/web/app/ios-landing/page.tsx`.

---

## 7. State table

The Director itself has four observable states; each has visual consequences
across multiple components.

| Director state | DirectorPresenceStrip | Mic FAB | Panel | Script |
| -------------- | --------------------- | ------- | ----- | ------ |
| **idle**       | hidden / muted        | vermilion, breathing | static | static, no cursor |
| **listening**  | shows quote + waveform pulses | slate, glowing | static | static |
| **thinking**   | director quote shown, waveform animates | slate (dim) | shimmer + REGEN pill | cursor visible |
| **retcon-syncing** | quote + waveform   | slate   | shimmer + REGEN pill | retcon highlight visible, cursor blinks |

The current MVP wires `idle` and `listening` to the mic toggle. `thinking` and
`retcon-syncing` are driven from mock data (`Beat.mockBeat03`); when the
backend is wired in, `DirectorState` becomes the single fan-out point.

---

## 8. Mapping table — design ↔ Swift ↔ web

| Design region            | Swift view                              | Web selector                 |
| ------------------------ | --------------------------------------- | ---------------------------- |
| Status bar               | (system)                                | `.phone-shell > … 9:41`      |
| Dynamic island           | (system, ActivityKit later)             | absolute div, `124×36`       |
| Nav bar                  | `Views/NavBar.swift`                    | `.director-breathe` row      |
| Director presence strip  | `Views/DirectorPresenceStrip.swift`     | "DIRECTOR GEON · LIVE" card  |
| Scene header             | `Views/SceneHeader.swift`               | `第二場` + "The confession." |
| Beat header              | `Views/BeatHeader.swift`                | "BEAT 03 · 0:51 · REVISED"   |
| Panel illustration       | `Views/PanelView.swift`                 | `<PanelRetconMobile />`      |
| Shimmer overlay          | `Components/ShimmerModifier.swift`      | `.panel-shimmer::before`     |
| Script body              | `Views/ScriptView.swift`                | `.serif` paragraph w/ `.retcon-mark` |
| Cursor                   | `Components/BlinkingCursor.swift`       | `.cursor-tick`               |
| Dialogue                 | `Views/DialogueBlock.swift`             | left-border block w/ name + line |
| Canon retcon             | `Views/CanonRetconBlock.swift`          | "CANON RETCON" slate card    |
| Next beat chips          | `Views/NextBeatChips.swift`             | `.next-chip` row             |
| Mic bar                  | `Views/MicBar.swift`                    | `.float-soft` mic + capsule  |
| Director avatar          | `Components/DirectorAvatarView.swift`   | `<DirectorMini />`           |
| Waveform                 | `Components/WaveformView.swift`         | `.wave-bar` array            |

---

## 9. Where the design lives

- **Native iOS app:** `apps/ios/` (SwiftUI, iOS 17+, XcodeGen).
  Run `brew install xcodegen && cd apps/ios && xcodegen && open Storyborn.xcodeproj`.
- **Web landing page:** `apps/web/app/ios-landing/page.tsx` (Next.js client
  component). Serves at `/ios` (i.e., `storyborn.com/ios`).
- **Backend integrations** (future): the `DirectorState` `@Observable` in
  `apps/ios/Storyborn/State/DirectorState.swift` is the single fan-out point.
  Wire it to `apps/voice/` (real-time STT + Director responses) and
  `packages/providers/src/image/` (panel generation).
