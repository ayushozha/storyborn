# STORYBORN Features - Codex Work Packet

This file is the implementation brief for the Codex-side agent. It is designed for parallel development with `features-claude.md`. The goal is to let multiple agents build at the same time without stepping on each other's files.

Primary Codex ownership: frontend studio, shared contracts, demo UX, visual polish, browser verification, and user-facing reliability.

Primary source of truth: `spec.md`.

## 1. Product North Star

STORYBORN is a voice-first cinematic world studio. The user speaks a story idea, a SpatialReal AI Director responds in real time, Bodhi background agents build the world in parallel, Z.AI generates story/vision/panels, Canon tracks continuity, and a user retcon changes the story live.

Hero moment:

> User: "Wait. Make the villain secretly his sister."

Expected result:

1. Canon timeline updates.
2. Relationship graph changes.
3. Affected panels visibly regenerate.
4. The Director keeps talking.
5. The activity feed shows background agents working.

## 2. Parallel Ownership Rules

Codex owns these paths:

```text
apps/web/**
packages/shared/**
docs/demo/**
docs/assets/**
README.md
design.md
```

Claude owns these paths:

```text
apps/voice/**
apps/sidecar/**
services/**
packages/server/**
packages/providers/**
```

Shared edit rules:

1. Codex may create and evolve `packages/shared/**`.
2. Claude may consume shared types, but should not rewrite shared contracts without noting the required change.
3. If a server contract changes, Claude should add a short note in `docs/agent-contract-notes.md`; Codex can then update shared types.
4. Do not edit `.env` except to add missing variable names without secret values.
5. Do not print secret values in logs, tests, screenshots, or docs.
6. Do not delete or refactor another agent's owned files.

## 3. Codex Feature Map

| ID | Feature | Priority | Owner | Depends on | Output |
| --- | --- | --- | --- | --- | --- |
| C01 | Monorepo/web scaffold | P0 | Codex | none | `apps/web`, workspace wiring |
| C02 | Shared contracts | P0 | Codex | C01 | schemas/events/types used by web and voice |
| C03 | Cinematic studio shell | P0 | Codex | C01 | three-column UI matching README/spec |
| C04 | Voice controller UI | P0 | Codex | C02 | microphone state, transcript, fallback text input |
| C05 | WebSocket client and mock adapter | P0 | Codex | C02 | browser client handles server events |
| C06 | Agent activity feed | P0 | Codex | C02, C05 | real-time visible tool/agent progress |
| C07 | Canon timeline | P0 | Codex | C02 | retcon events and canon version UI |
| C08 | Manhwa panel board | P0 | Codex | C02 | four-panel layout with loading/regenerated states |
| C09 | Character/world side panels | P1 | Codex | C02 | world card, character cards, relationship hints |
| C10 | SpatialReal avatar component | P0 | Codex | C03 | real SDK wrapper or robust placeholder |
| C11 | Retcon demo mode | P0 | Codex | C05-C08 | deterministic prince/sister scripted flow |
| C12 | Export/share card | P1 | Codex | C07-C09 | shareable episode summary/card |
| C13 | Visual reference upload UI | P1 | Codex | C03 | upload surface and event payload |
| C14 | Accessibility and responsive polish | P1 | Codex | C03-C13 | usable desktop/mobile layout |
| C15 | Frontend test harness | P0 | Codex | C01-C13 | unit/component/e2e smoke tests |
| C16 | Demo backup mode | P0 | Codex | C08-C12 | seeded data and offline fallback path |

## 4. C01 - Monorepo and Web Scaffold

Goal: create the frontend app structure without blocking Claude's server work.

Expected paths:

```text
apps/web/
  app/
    layout.tsx
    page.tsx
    globals.css
  components/
    studio/
    ui/
  lib/
    ws-client.ts
    audio.ts
    mock-events.ts
    demo-seed.ts
  package.json
```

Implementation notes:

1. Use Next.js App Router.
2. Use TypeScript.
3. Use Tailwind CSS 4 and shadcn/ui if scaffolding is stable.
4. Keep the first screen as the actual studio, not a landing page.
5. Use dense cinematic studio layout, not a marketing hero.
6. Do not require the voice server to be running for the UI to render.

Acceptance criteria:

1. `pnpm install` works from repo root.
2. `pnpm --filter web dev` or equivalent starts the app.
3. The app renders the studio with seeded demo data if no server is connected.
4. No secrets are exposed to client-side code except `NEXT_PUBLIC_*` variables.

## 5. C02 - Shared Contracts

Goal: define the common language between web, voice server, and sidecar.

Expected paths:

```text
packages/shared/src/
  world.ts
  character.ts
  scene.ts
  panel.ts
  canon.ts
  events.ts
  providers.ts
  index.ts
```

Core types:

1. `StoryWorld`
2. `StoryCharacter`
3. `StoryScene`
4. `StoryPanel`
5. `CanonEvent`
6. `AgentActivityEvent`
7. `ServerEvent`
8. `ClientEvent`
9. `ImageProviderName`
10. `VoiceState`

Required server-to-client events:

```ts
type ServerEvent =
  | { type: "session.ready"; payload: SessionReadyPayload }
  | { type: "voice.state"; payload: VoiceStatePayload }
  | { type: "transcript.delta"; payload: TranscriptDeltaPayload }
  | { type: "agent.activity"; payload: AgentActivityPayload }
  | { type: "world.updated"; payload: StoryWorld }
  | { type: "characters.updated"; payload: StoryCharacter[] }
  | { type: "scene.updated"; payload: StoryScene }
  | { type: "panel.updated"; payload: StoryPanel }
  | { type: "canon.updated"; payload: CanonEvent }
  | { type: "export.ready"; payload: ExportReadyPayload }
  | { type: "error"; payload: ErrorPayload };
```

Required client-to-server events:

```ts
type ClientEvent =
  | { type: "session.start"; payload: SessionStartPayload }
  | { type: "story.direction"; payload: { text: string } }
  | { type: "ui.response"; payload: { requestId: string; selectedOptionId: string } }
  | { type: "panel.regenerate"; payload: { panelId: string; reason?: string } }
  | { type: "asset.uploaded"; payload: { assetId: string; url: string; mimeType: string } }
  | { type: "export.request"; payload: { format: "card" | "json" | "trailer" } };
```

Acceptance criteria:

1. Types compile independently.
2. Web can render seeded objects that satisfy these contracts.
3. Claude can import these contracts from the voice server without browser-only dependencies.

## 6. C03 - Cinematic Studio Shell

Goal: make the app immediately judge-legible.

Layout:

1. Left rail: Director avatar, live voice state, transcript, push-to-talk/text fallback.
2. Center: four-panel manhwa board, selected panel controls, narration/play button, export button.
3. Right rail: world card, character cards, canon timeline, agent activity feed, visual reference upload.

Visual direction:

1. Ink-black base.
2. Deep cyan and warm coral accents.
3. Bone/off-white text.
4. Compact control-room density.
5. Manhwa-inspired panel treatment.
6. No decorative landing-page hero.

Acceptance criteria:

1. Main UI fits at desktop widths without overlap.
2. Mobile layout remains usable through stacked sections or tabs.
3. Loading states do not shift panel dimensions.
4. The product concept is understandable in under 10 seconds.

## 7. C04 - Voice Controller UI

Goal: show live conversational state even before audio is fully wired.

States:

1. `idle`
2. `connecting`
3. `listening`
4. `thinking`
5. `speaking`
6. `generating`
7. `error`

Controls:

1. Start session.
2. Stop session.
3. Push-to-talk fallback.
4. Text direction fallback.
5. Mute microphone.

Acceptance criteria:

1. WebSocket events update voice state.
2. Fallback text input sends `story.direction`.
3. UI clearly indicates whether Director is listening, speaking, or background agents are running.

## 8. C05 - WebSocket Client and Mock Adapter

Goal: let Codex build the full frontend before Claude's real voice server is done.

Implementation:

1. `createStorybornClient(url)` for real WebSocket.
2. `createMockStorybornClient()` for demo-mode events.
3. Shared event dispatcher with typed handlers.
4. Reconnect/backoff UI state.
5. Event log for debugging without secrets.

Mock flow:

1. Session starts.
2. Director asks revenge/forgiveness.
3. World Agent starts and completes.
4. Character Agent starts and completes.
5. Panel Agent streams four panels.
6. User enters retcon.
7. Canon Agent commits sister-villain event.
8. Panel Agent regenerates affected panels.

Acceptance criteria:

1. App works without backend.
2. Switching from mock to real server requires only env/config change.
3. Invalid events are handled gracefully.

## 9. C06 - Agent Activity Feed

Goal: make parallel agents visible.

Activity states:

1. queued
2. running
3. waiting
4. completed
5. failed
6. fallback

Required agents:

1. Director
2. World
3. Character
4. Scene
5. Panel
6. Voice
7. Canon
8. Safety

Acceptance criteria:

1. Feed updates as events arrive.
2. Agent status is scan-friendly.
3. Failures show fallback status instead of breaking the page.

## 10. C07 - Canon Timeline

Goal: make the living-world idea tangible.

Canon event types:

1. world_created
2. character_created
3. relationship_changed
4. fact_changed
5. twist_added
6. panel_regenerated
7. episode_exported

Hero event:

```text
Villain secretly revealed as protagonist's sister.
Source: user_voice or user_text
Affected panels: 3, 4
Canon version: +1
```

Acceptance criteria:

1. Timeline shows canon version.
2. Retcon event is visually highlighted.
3. Affected panels are linked or highlighted.

## 11. C08 - Manhwa Panel Board

Goal: render the primary visual output.

Requirements:

1. Four stable panel slots.
2. Loading skeleton per panel.
3. Generated image support.
4. Prompt/caption fallback if image unavailable.
5. Speech bubble overlay.
6. Regenerated panel animation or clear changed state.
7. Selected panel detail view.

Implementation options:

1. Use `react-konva` for canvas-like layout.
2. Use plain CSS grid fallback if Konva blocks progress.
3. Use `comicaljs` only where it saves time; simple bubbles are acceptable for MVP.

Acceptance criteria:

1. Four panels render from seeded data.
2. Updating one panel does not resize the whole board.
3. Retcon visibly changes at least one panel.

## 12. C09 - Character and World Panels

Goal: show generated story structure.

World card fields:

1. title
2. genre
3. tone
4. logline
5. rules
6. factions

Character card fields:

1. name
2. role
3. visual description
4. secret
5. motivation
6. voice style
7. relationships

Acceptance criteria:

1. Cards update from events.
2. Relationship changes are visible after retcon.
3. Empty states are polished.

## 13. C10 - SpatialReal Avatar Component

Goal: wrap SpatialReal without making it block UI progress.

Implementation:

1. `DirectorAvatar` component.
2. Reads only `NEXT_PUBLIC_SPATIALREAL_*` values client-side.
3. Shows placeholder if SDK, credentials, or avatar ID are unavailable.
4. Accepts emotional state from Director events.

States:

1. idle
2. listening
3. speaking
4. surprised
5. thinking
6. error

Acceptance criteria:

1. Placeholder looks intentional.
2. Real SDK integration can replace placeholder without layout changes.
3. Avatar state changes when voice state changes.

## 14. C11 - Retcon Demo Mode

Goal: guarantee the hero moment works even if live model calls are slow.

Scripted sequence:

1. Seed story: failed prince hacker monk in future Seoul.
2. User direction: revenge, lonely.
3. Initial panels render.
4. User retcon: villain secretly his sister.
5. Canon event appears.
6. Relationship card updates.
7. Two panels regenerate with sister context.
8. Director transcript acknowledges emotional shift.

Acceptance criteria:

1. One-click demo reset.
2. Retcon can be triggered from text fallback.
3. Retcon can also be triggered by server event if Claude side is ready.

## 15. C12 - Export and Share Card

Goal: create a judge-friendly artifact.

Export card includes:

1. title
2. logline
3. four panels
4. character list
5. canon twist
6. creator/provenance note
7. AI-generated label

Formats:

1. In-app share page or modal.
2. JSON export.
3. PNG export if fast.

Acceptance criteria:

1. Export works with seeded data.
2. Export works after retcon.
3. Export never includes secret env values.

## 16. C13 - Visual Reference Upload UI

Goal: support Voice & Vision story even if full vision pipeline is deferred.

Requirements:

1. Drag-and-drop or file input.
2. Preview image.
3. Store local object URL or uploaded URL.
4. Emit `asset.uploaded` event.
5. Show "reference attached" in activity feed.

Acceptance criteria:

1. Image preview renders.
2. Unsupported file types are rejected.
3. Upload state is visible.

## 17. C14 - Accessibility and Responsive Polish

Requirements:

1. Keyboard-accessible controls.
2. Clear focus states.
3. Sufficient contrast.
4. No text overlap at mobile or desktop sizes.
5. Buttons have stable dimensions.
6. Motion is tasteful and not required for comprehension.

Acceptance criteria:

1. Basic axe/playwright accessibility pass.
2. Desktop and mobile screenshots are non-overlapping.
3. Every icon-only button has an accessible label.

## 18. C15 - Frontend Test Harness

Minimum test setup:

1. Typecheck.
2. Lint if configured.
3. Unit tests for event reducer/state store.
4. Component tests for timeline/panel board if practical.
5. Playwright smoke test for the full mock demo.

Critical Playwright flow:

1. Open app.
2. Start mock session.
3. Verify Director visible.
4. Verify four panel slots.
5. Send text retcon.
6. Verify canon event.
7. Verify regenerated panel indicator.
8. Open export card.

Acceptance criteria:

1. Mock demo test passes locally.
2. Failure output includes screenshots.

## 19. C16 - Demo Backup Mode

Goal: make the demo resilient if APIs fail.

Requirements:

1. Seeded story data.
2. Seeded character data.
3. Seeded panel placeholders or generated backups.
4. Seeded canon retcon event.
5. Toggle between live and demo mode.

Acceptance criteria:

1. Demo mode works offline.
2. Demo mode is visually close to live mode.
3. UI clearly avoids exposing that it is only mocked unless the presenter chooses to disclose it.

## 20. Codex Integration Contract With Claude

Codex expects Claude to provide:

1. A WebSocket endpoint at `NEXT_PUBLIC_VOICE_WS_URL`.
2. Server events matching `packages/shared/src/events.ts`.
3. `session.ready` on connection/start.
4. `voice.state` updates.
5. `agent.activity` updates for tool calls.
6. `world.updated`, `characters.updated`, `scene.updated`, `panel.updated`, and `canon.updated` payloads.
7. A text fallback path through `story.direction`.

Claude expects Codex to provide:

1. Shared event types.
2. UI that can consume partial events.
3. A frontend that does not crash if images are delayed.
4. Mock-mode parity with the intended server event shape.

## 21. Codex Build Order

Build in this order:

1. C01 monorepo/web scaffold.
2. C02 shared contracts.
3. C03 studio shell.
4. C05 mock WebSocket client.
5. C08 panel board.
6. C07 canon timeline.
7. C06 agent activity feed.
8. C04 voice controller.
9. C11 retcon demo mode.
10. C10 avatar wrapper.
11. C09 world/character panels.
12. C12 export card.
13. C13 visual upload.
14. C14 polish.
15. C15 tests.
16. C16 backup mode.

## 22. Codex Definition of Done

Codex work is done when:

1. The web app starts.
2. The app renders a polished studio screen.
3. Mock demo flow works end to end.
4. Retcon updates canon and panels visibly.
5. WebSocket client can switch to real backend.
6. Shared event contracts are documented and typed.
7. Export card works.
8. Frontend smoke tests pass or blocked tests are documented.
9. No secrets are logged or committed.
