# STORYBORN Comprehensive Test Plan

This document maps directly to `features-codex.md` and `features-claude.md`. It is meant for multiple agents working in parallel: Codex can validate frontend/UI behavior while Claude validates server/provider/agent behavior, and both can converge on the same end-to-end demo flows.

Primary source of truth: `spec.md`.

## 1. Test Strategy

STORYBORN has one critical promise:

> The user speaks or types a story direction, the Director responds, background agents work in parallel, manhwa panels render, and canon updates live after a retcon.

The test strategy prioritizes that promise over exhaustive production coverage.

Test tiers:

1. **Static checks:** typecheck, lint, formatting, import health.
2. **Unit tests:** reducers, event parsing, canon logic, provider routing.
3. **Component tests:** panel board, canon timeline, activity feed, voice controller.
4. **Integration tests:** WebSocket event stream, mock providers, sidecar endpoints.
5. **End-to-end tests:** full mock demo, retcon, export card.
6. **Manual demo rehearsal:** voice, avatar, live provider, fallback provider, backup path.

## 2. Required Test Environments

| Environment | Purpose | Secrets required |
| --- | --- | --- |
| Local mock mode | deterministic frontend/backend tests | no |
| Local live voice mode | Bodhi/Gemini voice verification | `GOOGLE_API_KEY` |
| Z.AI provider mode | GLM/CogView verification | `ZAI_API_KEY_1..5` or `ZHIPU_API_KEY` |
| Fallback provider mode | Gemini/OpenAI image/reasoning fallback | provider-specific keys |
| Sidecar mode | ChromaDB/Pillow/Vidu/x402 routes | no for mock, yes for live providers |
| Velda quality mode | backup image generation | `VELDA_GPU_ENDPOINT`, `VELDA_GPU_API_KEY` |

Rules:

1. CI/default tests must pass without real API keys.
2. Live-provider tests must be opt-in.
3. No test may print secret values.
4. Screenshots and logs must not include `.env` contents.

## 3. Suggested Commands

Root commands to add when scaffolding:

```bash
pnpm test
pnpm typecheck
pnpm lint
pnpm test:e2e
pnpm test:mock-demo
pnpm test:providers
```

Frontend commands:

```bash
pnpm --filter web test
pnpm --filter web test:e2e
pnpm --filter web typecheck
pnpm --filter web lint
```

Voice server commands:

```bash
pnpm --filter voice test
pnpm --filter voice typecheck
pnpm --filter voice dev
```

Sidecar commands:

```bash
uv run pytest
uv run ruff check .
uv run fastapi dev src/main.py
```

Use equivalent commands if package names differ after scaffolding.

## 4. Feature Coverage Matrix

| Feature | Unit | Component | Integration | E2E | Manual |
| --- | --- | --- | --- | --- | --- |
| C01 web scaffold | yes | no | yes | yes | yes |
| C02 shared contracts | yes | no | yes | no | yes |
| C03 studio shell | no | yes | no | yes | yes |
| C04 voice controller UI | yes | yes | yes | yes | yes |
| C05 WebSocket client/mock | yes | no | yes | yes | yes |
| C06 activity feed | yes | yes | yes | yes | yes |
| C07 canon timeline | yes | yes | yes | yes | yes |
| C08 panel board | yes | yes | yes | yes | yes |
| C09 world/character panels | yes | yes | yes | yes | yes |
| C10 SpatialReal avatar | no | yes | yes | yes | yes |
| C11 retcon demo mode | yes | yes | yes | yes | yes |
| C12 export card | yes | yes | yes | yes | yes |
| C13 visual upload UI | yes | yes | yes | yes | yes |
| C14 accessibility/responsive | no | yes | no | yes | yes |
| C15 frontend harness | yes | yes | yes | yes | no |
| C16 backup mode | yes | yes | yes | yes | yes |
| L01 voice scaffold | yes | no | yes | yes | yes |
| L02 Bodhi VoiceSession | yes | no | yes | optional | yes |
| L03 Director Agent | yes | no | yes | yes | yes |
| L04 event bridge | yes | no | yes | yes | yes |
| L05 Z.AI provider routing | yes | no | yes | no | yes |
| L06 ImageProvider abstraction | yes | no | yes | no | yes |
| L07-L10 story/panel tools | yes | no | yes | yes | yes |
| L11 Canon Agent | yes | no | yes | yes | yes |
| L12 Voice Agent | yes | no | yes | optional | yes |
| L13 Visual reasoning | yes | no | yes | optional | yes |
| L14 Safety Agent | yes | no | yes | no | yes |
| L15-L19 sidecar/provenance | yes | no | yes | optional | yes |
| L20 backend harness | yes | no | yes | no | no |
| L21 demo fallback | yes | no | yes | yes | yes |

## 5. P0 End-to-End Test: Mock Demo

ID: E2E-P0-001

Purpose: verify the whole user-visible story works without external APIs.

Preconditions:

1. Web app runs in mock/demo mode.
2. Backend may be absent or running in demo mode.
3. No live secrets required.

Steps:

1. Open the studio page.
2. Verify AI Director avatar/placeholder is visible.
3. Verify four panel slots are visible.
4. Start mock session.
5. Verify transcript shows Director prompt.
6. Verify activity feed shows World, Character, Panel, Voice, and Canon agents.
7. Verify world card and character cards populate.
8. Verify four panels populate.
9. Submit retcon text: "Wait. Make the villain secretly his sister."
10. Verify Canon timeline adds sister-villain event.
11. Verify relationship card updates.
12. Verify at least one affected panel shows regenerated/changed state.
13. Open export card.
14. Verify export card includes title, logline, panels, canon twist, AI-generated label.

Expected result:

1. No uncaught errors.
2. No layout overlap.
3. Retcon is visible.
4. Export works after retcon.

## 6. P0 End-to-End Test: Real Backend Event Stream

ID: E2E-P0-002

Purpose: verify Codex frontend can consume Claude backend events.

Preconditions:

1. Voice server runs in demo mode.
2. Web app points to `NEXT_PUBLIC_VOICE_WS_URL`.

Steps:

1. Open studio page.
2. Connect to voice server.
3. Verify `session.ready`.
4. Send `story.direction` with seed prompt.
5. Verify `agent.activity` events.
6. Verify `world.updated`, `characters.updated`, `scene.updated`, and `panel.updated`.
7. Send sister-villain retcon.
8. Verify `canon.updated`.
9. Verify panel regeneration events.

Expected result:

1. Event payloads match shared contracts.
2. Frontend does not depend on mock-only fields.
3. Partial event arrival order does not break UI.

## 7. P0 End-to-End Test: Live Voice Smoke

ID: E2E-P0-003

Purpose: verify Bodhi/Gemini Live path is at least usable for the demo.

Preconditions:

1. `GOOGLE_API_KEY` configured.
2. Microphone available.
3. Voice server running with live voice enabled.

Steps:

1. Start voice session.
2. Speak the seed story.
3. Verify Director responds.
4. Interrupt or use text fallback for retcon.
5. Verify backend emits retcon/canon events.

Expected result:

1. Voice session starts.
2. Director response arrives.
3. If audio fails, text fallback still drives the story.

Failure handling:

1. Capture logs without secrets.
2. Switch to text fallback and mock/demo mode for presentation if needed.

## 8. C01 Web Scaffold Tests

Static:

1. App compiles.
2. TypeScript config is valid.
3. No browser import leaks into shared server-safe package.

Integration:

1. Root workspace can install dependencies.
2. Web dev server starts.
3. Unknown env values do not crash the app.

Manual:

1. Open page in browser.
2. Verify first screen is studio, not landing page.

## 9. C02 Shared Contract Tests

Unit:

1. Event fixtures satisfy TypeScript types.
2. Invalid event type is rejected or handled.
3. Canon and panel fixtures serialize to JSON.

Integration:

1. Web imports shared package.
2. Voice imports shared package.
3. No shared type imports React or browser-only APIs.

## 10. C03 Studio Shell Tests

Component:

1. Renders left avatar/transcript column.
2. Renders center panel board.
3. Renders right world/canon/activity column.
4. Empty states are visible and polished.

Responsive:

1. Desktop: no overlap at 1440x900.
2. Laptop: no overlap at 1280x720.
3. Mobile: usable at 390x844.

Manual:

1. Judge can understand product in under 10 seconds.

## 11. C04 Voice Controller Tests

Unit:

1. Voice state reducer transitions correctly.
2. Error state can recover to idle.
3. Text fallback trims empty input.

Component:

1. Start/stop controls render.
2. Listening/speaking/thinking states show distinct UI.
3. Text fallback sends `story.direction`.

Integration:

1. `voice.state` event updates UI.
2. `transcript.delta` appends transcript text.

## 12. C05 WebSocket Client Tests

Unit:

1. Parses valid event JSON.
2. Ignores malformed JSON without crashing.
3. Handles reconnect attempts.
4. Routes every known event to correct handler.

Integration:

1. Mock adapter emits full seed flow.
2. Real WebSocket adapter connects to demo backend.
3. Client can switch mock/real by config.

## 13. C06 Agent Activity Feed Tests

Unit:

1. Activity reducer adds new agent events.
2. Later status updates replace or append correctly.
3. Failed tool shows failed state.
4. Fallback tool shows fallback state.

Component:

1. All named agents render.
2. Running/completed/failed states are visually distinct.
3. Feed remains readable with many events.

## 14. C07 Canon Timeline Tests

Unit:

1. Canon version increments.
2. Relationship change event renders correct label.
3. Affected panel IDs are preserved.

Component:

1. Empty state renders.
2. Retcon event is highlighted.
3. Timeline does not overflow container.

E2E:

1. Sister-villain retcon appears after user direction.

## 15. C08 Manhwa Panel Board Tests

Unit:

1. Panel sorting by order/index is stable.
2. Missing image falls back to prompt/caption.
3. Regenerated panel status is retained.

Component:

1. Four panel slots render.
2. Loading state has stable dimensions.
3. Speech bubbles/captions do not overlap controls.
4. Selected panel detail opens.

E2E:

1. Initial panels render.
2. Retcon changes panel content.

Visual:

1. Screenshot desktop and mobile.
2. Verify panels are not blank unless in loading state.

## 16. C09 World and Character Panel Tests

Unit:

1. World payload renders title/logline/rules.
2. Character relationship update is applied.
3. Missing optional fields do not crash.

Component:

1. Character cards are readable.
2. Sister relationship is visible after retcon.

## 17. C10 SpatialReal Avatar Tests

Component:

1. Placeholder renders without credentials.
2. SDK wrapper does not run server-side.
3. Avatar state changes for listening/speaking/thinking.

Integration:

1. Missing `NEXT_PUBLIC_SPATIALREAL_*` values show fallback.
2. Present env values initialize SDK path without exposing private API key.

Manual:

1. Avatar is visible in first viewport.
2. Placeholder still looks intentional if SDK fails.

## 18. C11 Retcon Demo Mode Tests

Unit:

1. Retcon trigger maps to canon event.
2. Demo event sequence is deterministic.

E2E:

1. Trigger retcon.
2. Verify canon update.
3. Verify character relationship update.
4. Verify affected panel update.
5. Verify Director transcript acknowledges change.

## 19. C12 Export Card Tests

Unit:

1. Export model includes title, logline, panels, canon twist.
2. Export excludes secret/env fields.

Component:

1. Export modal/page opens.
2. Export after retcon includes updated canon.
3. Empty panel images fall back gracefully.

Manual:

1. Export looks good enough for judges/screenshots.

## 20. C13 Visual Upload Tests

Unit:

1. Rejects unsupported file type.
2. Accepts image MIME types.
3. Emits `asset.uploaded` payload.

Component:

1. Preview renders.
2. Remove/replace action works.
3. Upload state is visible.

## 21. C14 Accessibility and Responsive Tests

Accessibility:

1. Buttons have accessible names.
2. Form controls have labels.
3. Keyboard can reach primary actions.
4. Focus states are visible.
5. Color contrast is acceptable for main text.

Responsive:

1. 390x844 mobile.
2. 768x1024 tablet.
3. 1280x720 laptop.
4. 1440x900 desktop.

Expected result:

1. No incoherent overlap.
2. No clipped button text.
3. Panel board remains usable.

## 22. L01 Voice Server Scaffold Tests

Unit:

1. Env validation masks values.
2. Default port is applied.
3. Demo mode does not require live keys.

Integration:

1. Server starts.
2. WebSocket accepts connection.
3. `session.ready` emits.
4. Graceful shutdown works.

## 23. L02 Bodhi VoiceSession Tests

Unit:

1. VoiceSession config builds from env.
2. Missing `GOOGLE_API_KEY` fails clearly outside demo mode.

Integration:

1. Bodhi import succeeds.
2. Session can start in live environment.
3. Voice disabled path works for tests.

Manual:

1. Speak one seed prompt.
2. Confirm Director response.

## 24. L03 Director Agent Tests

Unit:

1. Seed prompt triggers world/character/panel tools.
2. Retcon prompt triggers `update_canon`.
3. Director response is concise.

Integration:

1. Director emits activity events.
2. Tool failures produce graceful response.

## 25. L04 Event Bridge Tests

Unit:

1. Every server event serializes.
2. Error event includes safe message.
3. Agent activity event includes agent/tool/status.

Integration:

1. Frontend receives event stream.
2. Partial update order is tolerated.

## 26. L05 LLM Provider Routing Tests

Unit:

1. `LLM_PROVIDER=zai` selects Z.AI provider.
2. `LLM_PROVIDER=google` selects Google provider.
3. `LLM_PROVIDER=openai` selects OpenAI provider.
4. Missing selected provider key fails clearly.
5. Missing unselected provider key does not fail.

Mock integration:

1. Mock provider returns deterministic world/character/scene objects.

Live opt-in:

1. Z.AI smoke text generation.
2. Fallback provider smoke text generation if configured.

## 27. L06 ImageProvider Tests

Unit:

1. `IMAGE_PROVIDER` selects correct provider.
2. `IMAGE_EDIT_PROVIDER` selects correct edit provider.
3. Mock provider returns panel image placeholder.
4. Unsupported edit returns structured unsupported result.

Mock integration:

1. Generate four panels.
2. Edit or regenerate affected panel.

Live opt-in:

1. CogView generates one panel.
2. Gemini/OpenAI fallback generates one panel if configured.
3. Velda provider reaches health endpoint if configured.

## 28. L07-L10 Story and Panel Tool Tests

World Agent:

1. Given seed prompt, returns title/logline/rules/factions.
2. Emits `world.updated`.

Character Agent:

1. Returns protagonist, villain, mentor/rival.
2. Stable IDs.
3. Relationship update possible.

Scene Agent:

1. Returns four-panel plan.
2. Includes emotional goal and dialogue.

Panel Agent:

1. Generates four panel payloads.
2. Emits `panel.updated` per panel.
3. Retcon regenerates affected panels.
4. Image failure falls back to prompt-only panel.

## 29. L11 Canon Agent Tests

Unit:

1. Adds canon event.
2. Increments version.
3. Identifies affected panels.
4. Sister-villain relationship is represented structurally.
5. Duplicate retcon does not create incoherent duplicate state.

Integration:

1. `update_canon` emits `canon.updated`.
2. `regenerate_panels` receives affected panel IDs.

## 30. L12 Voice Agent Tests

Unit:

1. Produces narrator direction.
2. Produces character voice style.
3. Produces emotional tags.

Integration:

1. Voice direction appears in event stream or scene payload.
2. Missing TTS provider does not fail demo.

## 31. L13 Visual Reasoning Tests

Unit:

1. Accepts image reference payload.
2. Returns structured scene analysis.
3. Missing model returns fallback analysis.

Manual:

1. Upload visual reference.
2. Ask "make it darker" or "make her angrier."
3. Verify prompt/canon/scene updates reflect reference.

## 32. L14 Safety Agent Tests

Unit:

1. Blocks explicit sexual content.
2. Blocks real-person likeness without consent.
3. Blocks living artist imitation by name.
4. Allows broad style descriptors.
5. Allows non-graphic dark fantasy conflict.

Integration:

1. Unsafe prompt produces safe Director response.
2. Safe prompt proceeds to tool calls.

## 33. L15-L19 Sidecar and Provenance Tests

Sidecar health:

1. `GET /health` returns OK.
2. Missing optional providers do not break health.

Character RAG:

1. Index seeded characters.
2. Lookup rooftop scene returns protagonist and sister-villain.
3. Fallback works if ChromaDB unavailable.

Panel composition:

1. Compose panel with image.
2. Compose panel without image placeholder.
3. Captions/bubbles are visible.

Video:

1. Submit video job.
2. Poll status.
3. Slow provider returns pending, not crash.

Mint/provenance:

1. Finalize local provenance artifact.
2. x402/OpenClaw failure returns mint-ready fallback.
3. Private key is never logged.

## 34. L21 Demo Fallback Tests

Integration:

1. `DEMO_MODE=true` emits full event stream.
2. Event shapes match live mode.
3. Retcon works without external providers.
4. Export-ready payload is produced.

E2E:

1. Web app can run entirely from demo backend.
2. Same Playwright mock demo passes against backend demo mode.

## 35. Provider Fallback Test Plan

Reasoning fallback:

1. Start with `LLM_PROVIDER=zai`.
2. Simulate Z.AI failure.
3. Verify structured error.
4. Set `LLM_PROVIDER=google`.
5. Restart.
6. Verify same tool contract returns usable data.

Image fallback:

1. Set `IMAGE_PROVIDER=cogview`.
2. Generate one panel.
3. If failure simulated, set `IMAGE_PROVIDER=gemini`.
4. Verify panel payload shape unchanged.
5. If edit unsupported, set `IMAGE_EDIT_PROVIDER=gemini` or `openai`.
6. Verify retcon still updates panels.

Velda fallback:

1. Configure Velda endpoint in non-critical path.
2. Generate backup image.
3. Verify timeout does not block live app.

## 36. Performance Targets

Frontend:

1. Studio first render under 2 seconds in local dev after compile.
2. Mock retcon visible under 1 second.
3. Panel layout stable during loading/regeneration.

Backend:

1. `update_canon` returns under 500 ms in mock mode.
2. Demo event stream completes initial story under 8 seconds.
3. Tool failures emit errors within configured timeout.

Live demo:

1. Director should acknowledge user within 2 seconds when possible.
2. First visible story artifact should arrive within 10 seconds.
3. Full panel generation may continue in background.

## 37. Security and Secret Handling Tests

Static:

1. Search source for hardcoded API key patterns.
2. Ensure `.env` is ignored.
3. Ensure client bundle only uses `NEXT_PUBLIC_*`.

Runtime:

1. Provider errors mask keys.
2. Logs do not print env contents.
3. Export card excludes secrets.
4. Test artifacts/screenshots exclude secrets.

Commands:

```bash
rg --line-number --hidden -g "!*.env" -g "!node_modules/**" -g "!pnpm-lock.yaml" "sk-|ZAI_API_KEY_[0-9]+=|SPATIALREAL_API_KEY=|OPENAI_API_KEY=|GOOGLE_API_KEY=" .
```

Use safe searching carefully; do not print `.env` values in shared logs.

## 38. Manual Demo Rehearsal Checklist

Before judging:

1. Start web app.
2. Start voice server.
3. Confirm provider env choices.
4. Confirm demo mode toggle.
5. Confirm microphone permission.
6. Confirm SpatialReal avatar or polished placeholder.
7. Run seed story.
8. Trigger sister-villain retcon.
9. Confirm canon timeline updates.
10. Confirm panels update.
11. Confirm export card.
12. Confirm backup video is available.
13. Confirm no terminal with secrets is visible.

## 39. Definition of Release-Ready for Hackathon

The project is ready to present when:

1. Mock demo E2E passes.
2. Backend demo event stream works.
3. At least one live model provider path has been smoke-tested.
4. The retcon flow works reliably.
5. The UI is readable and non-overlapping on the presentation machine.
6. Export/share card works.
7. A backup demo recording exists.
8. The team knows the fallback switches:
   - `LLM_PROVIDER`
   - `IMAGE_PROVIDER`
   - `IMAGE_EDIT_PROVIDER`
   - `VIDEO_PROVIDER`
9. Secrets are not exposed.
10. README and spec are consistent with the demo.
