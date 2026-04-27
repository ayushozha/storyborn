# Storyborn Landing Page Design

This document describes the current `landing/` implementation for Storyborn:
a soft pastel SaaS landing page with a translucent smart-studio HUD embedded
inside the hero product visual.

The previous editorial/manhwa visual language has been replaced. The new
direction follows the provided references more closely:

- Rounded white product shell on a pale blue page background.
- Large black Manrope-style SaaS headline.
- Pill navigation, pill buttons, and soft shadows.
- Pastel gradient media cards.
- A translucent cyan holographic dashboard treatment inspired by the smart
  factory UI references.
- Clean stacked mobile composition with no horizontal overflow.

## Design Intent

Storyborn is presented as an approachable AI story studio, not as a dark
cyberpunk poster. The page should feel like a polished creative SaaS product
with enough futuristic system detail to make the product feel technical and
alive.

The core message:

> Create cinematic worlds with your AI story studio.

The page explains that a user can speak one story idea, get a live AI Director
response, and let parallel background agents create canon, panels, characters,
voices, and retcons.

## Reference Synthesis

### Sonantic-style SaaS References

The Sonantic references drive the overall page architecture:

- Centered rounded page frame.
- Generous white space.
- Pill navigation floating in the header.
- Oversized black headline with tight line height.
- Pastel gradient CTA button.
- Rounded media cards with soft illustration-style art.
- Large footer wordmark on a pink gradient wash.
- Mobile layout that stacks as one long editorial product page.

### Smart Factory HUD References

The smart factory references drive the hero product visual:

- Cyan glass overlays.
- Circular live metric dial.
- Small rows of machine-like status data.
- Thin grid lines.
- Translucent panels with blur.
- Cool blue/cyan lighting against a pale background.
- Technical labels that imply a live system without turning the page into a
  dense dashboard.

## Product Story

The page is structured around a single product promise:

1. Speak a story idea.
2. The AI Director responds immediately.
3. Background agents build the world, characters, panels, voices, and canon.
4. The user can interrupt and retcon the story live.
5. The output becomes a cinematic world that keeps changing with direction.

The page intentionally keeps the copy compact and product-like. It avoids long
manifesto blocks so the design can match the clean SaaS references.

## Page Architecture

### 1. Hero Shell

File: `landing/src/App.tsx`

Primary section: `.hero-shell`

The hero is a two-column layout on desktop:

- Left: brand promise, supporting copy, CTA row, and pastel audio/story chip.
- Right: rounded mint product card containing the Director panel and HUD.

Desktop behavior:

- The page sits inside `.page-frame`, a large rounded white shell.
- Header uses a three-column layout: brand, nav, actions.
- Hero content aligns with the product visual rather than filling the full
  viewport edge-to-edge.

Mobile behavior:

- Header keeps only brand and contact CTA.
- Navigation hides.
- Hero text stacks above the product card.
- Product card height compresses while keeping the HUD readable.

### 2. Platform Benefit Cards

Section: `.benefit-section`

Purpose:

- Show the breadth of the platform through three rounded audio/story cards.
- Mirror the Sonantic card treatment while using Storyborn content.

Cards:

- Cyberpunk Seoul: world seed.
- Failed prince: character voice.
- Sister villain: canon retcon.

Visual treatment:

- Large rounded gradient art blocks.
- White circular play buttons.
- Pill tags.
- Short bold card titles.

### 3. Split Feature

Section: `.split-feature`

Purpose:

- Introduce the bigger market promise: storytellers and studios can build
  worlds from voice.

Layout:

- Left: large pastel scene preview with circular abstract art and small tiles.
- Right: product copy with micro-pill and arrow action.

This section keeps the page from becoming only a grid of cards. It gives the
middle of the page a larger editorial moment while staying inside the reference
style.

### 4. Studio Tools

Section: `.studio-section`

Purpose:

- Translate the product into concrete capabilities.

Cards:

- Speak once. The studio starts.
- Panels, voices, canon.
- Interrupt the story live.

Visual treatment:

- Soft gray cards.
- Rounded abstract art blocks.
- Pill category labels.
- Arrow action buttons.

### 5. Latest Updates

Section: `.updates-section`

Purpose:

- Provide a product-news style section similar to the reference landing page.
- Keep the design feeling like a real product page rather than a static hero.

Cards:

- World engine.
- Avatar director.
- Manhwa board.
- Canon memory.

### 6. HUD CTA

Section: `.hud-cta`

Purpose:

- Create a high-contrast conversion moment before the footer.
- Use the striped blue reference style from the Sonantic page while keeping a
  Storyborn message.

Visual treatment:

- Blue vertical stripe background.
- Frosted glass center card.
- Pastel icon block.
- Gradient CTA.

### 7. Footer

Section: `.footer`

Purpose:

- End with a large brand signal and newsletter CTA.
- Match the oversized wordmark treatment in the mobile reference.

Visual treatment:

- Pink gradient background.
- Large black `Storyborn` wordmark.
- Thin divider rules.
- Simple footer navigation.

## Visual System

### Typography

Primary font:

```css
font-family: Manrope, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
```

Typography principles:

- Use one clean sans-serif family throughout.
- Headlines are heavy, black, and tightly set.
- Body copy is medium gray with comfortable line height.
- Labels and pills use high font weight, not monospace.
- Letter spacing stays at `0` to avoid brittle responsive behavior.

Key headline scales:

- Desktop hero: `64px`, line-height `0.96`.
- Section headings: `48px`, line-height near `1.08`.
- Mobile headings: `38px`.
- Mobile footer wordmark: `58px` to avoid clipping.

### Color Tokens

Defined in `landing/src/styles.css`:

```css
:root {
  --page: #dcecf1;
  --shell: #fbfbfb;
  --panel: #f4f6f7;
  --panel-2: #edf3f4;
  --ink: #111111;
  --muted: #5d6369;
  --line: rgba(17, 17, 17, 0.08);
  --blue: #7f88ee;
  --pink: #ef7798;
  --mint: #d8efeb;
  --cyan: #7ce9ff;
  --hud: #6abff8;
  --gold: #ffd76a;
}
```

Color roles:

- `--page`: pale blue background behind the product shell.
- `--shell`: main rounded page container.
- `--ink`: headline and high-priority UI text.
- `--muted`: body copy and supporting text.
- `--blue` and `--pink`: primary CTA gradient and brand mark.
- `--mint`: hero product-card background.
- `--cyan`, `--hud`, and `--gold`: smart-studio HUD accents.

### Surfaces

Primary surfaces:

- `.page-frame`: large rounded white page shell.
- `.hero-shell`: top white-to-mint gradient area.
- `.product-card`: mint product surface.
- `.director-panel`: device-like inner viewport.
- `.factory-hud`: translucent smart-factory-inspired HUD.
- `.voice-card`, `.tool-card`, `.update-card`: soft rounded content cards.

Border radius tokens:

```css
--radius-xl: 46px;
--radius-lg: 30px;
--radius-md: 18px;
```

Shadow:

```css
--shadow: 0 34px 110px rgba(81, 104, 118, 0.22);
```

The design uses soft ambient shadows rather than hard editorial shadows.

## Component Notes

### Header

Component: `Header`

Classes:

- `.site-header`
- `.brand`
- `.brand-mark`
- `.header-actions`

Behavior:

- Desktop: brand, centered navigation, search/contact actions.
- Mobile: brand and contact CTA only.

The brand mark is built from three overlapping pastel circles, matching the
soft audio/platform identity of the reference.

### Primary Button

Class: `.primary-btn`

Usage:

- Hero CTA.
- HUD CTA.
- Footer newsletter CTA.

Visual style:

- Blue-to-pink gradient.
- White text.
- Circular arrow capsule attached on the right.
- Soft pink shadow.

### Product Card

Class: `.product-card`

Purpose:

- A large mint product preview that acts like the visual anchor of the hero.

It contains:

- A pill toolbar with abstract social/search controls.
- The `.director-panel` viewport.
- A bottom white fade so the product visual feels embedded into the page.

### Director Panel

Component: `DirectorPanel`

Classes:

- `.director-panel`
- `.director-face`
- `.callout`
- `.factory-hud`
- `.hud-dial`
- `.hud-list`

Purpose:

- Combine the Sonantic-style human/audio visual with the smart factory HUD
  design language.

Important details:

- Rounded device frame.
- Grid background.
- Black notch at the top.
- CSS-built avatar/headphones visual.
- Floating pill callouts: voice direction, speech to scene, canon update,
  panel render.
- Translucent HUD at the bottom with a live dial and status rows.

### Voice Cards

Classes:

- `.voice-grid`
- `.voice-card`
- `.voice-art`
- `.voice-tags`

Purpose:

- Adapt the reference audio cards to Storyborn's creative workflow.

The card artwork is CSS-generated, not static images. Each card uses a
different pastel gradient but shares the same structure.

### Studio Tool Cards

Classes:

- `.studio-grid`
- `.tool-card`
- `.tool-art`

Purpose:

- Explain the core workflow with compact product-card modules.

The art blocks are intentionally abstract. They give the page the glossy SaaS
feel from the reference without requiring external image assets.

## Responsive Behavior

Breakpoints:

- `1120px`: desktop grid collapses to stacked tablet layout.
- `760px`: mobile layout activates.

Mobile rules:

- Page frame width becomes `calc(100% - 20px)`.
- Outer radius reduces to `28px`.
- Header nav hides.
- Hero headline drops to `38px`.
- Product card height reduces to `490px`.
- Director avatar scales down.
- HUD dial hides, HUD rows remain visible.
- Voice cards, studio cards, and updates become single column.
- Footer wordmark reduces to `58px`.

Mobile verification:

- Checked at `390x1100`.
- `document.body.scrollWidth` equals viewport width.
- No horizontal overflow.

## Accessibility

Accessibility choices in the implementation:

- Navigation uses real anchor elements.
- CTA and card actions use real anchors or buttons.
- Focus states are defined for anchors and buttons.
- Decorative icon buttons have `aria-label` when the visible text is hidden.
- Mobile avoids horizontal overflow.
- The page respects `prefers-reduced-motion`.
- Text is black or dark gray on light surfaces for strong contrast.

## Implementation Map

Main files:

```text
landing/
  index.html
  src/
    App.tsx
    main.tsx
    styles.css
```

`App.tsx` owns:

- Data arrays for cards and HUD rows.
- Page section structure.
- Header.
- Director panel.
- Footer.

`styles.css` owns:

- Design tokens.
- Layout system.
- Component visuals.
- CSS-generated artwork.
- Responsive behavior.

`index.html` owns:

- Page title and meta description.
- Theme color.
- Inline SVG favicon.
- Manrope font loading.

## Verification

Commands used:

```bash
pnpm build
```

Browser verification:

- Desktop viewport: `1440x900`.
- Mobile viewport: `390x1100`.
- No console errors.
- No mobile horizontal overflow.

Current local preview:

```text
http://localhost:3001
```

## Future Design Enhancements

Potential improvements:

- Replace CSS avatar with a generated Storyborn Director portrait.
- Add a real animated story panel preview inside the product card.
- Add an audio waveform tied to a playable sample.
- Add a short "live retcon" interaction where clicking a card changes the HUD
  rows and panel labels.
- Add subtle entrance motion once the static layout is approved.
