# STORYBORN Features - Claude Work Packet

This file is the implementation brief for the Claude-side agent. It is designed for parallel development with `features-codex.md`. The goal is to let multiple agents build at the same time without creating merge conflicts.

Primary Claude ownership: voice server, Bodhi agents/tools, Z.AI provider routing, image/video providers, Canon logic, optional Python sidecar, and provenance/mint bridge.

Primary source of truth: `spec.md`.

## 1. Product North Star

STORYBORN is a voice-first cinematic world engine. The user talks to an embodied AI Director. The Director remains conversational while background agents generate the world, characters, manhwa panels, voice direction, and canon updates.

Hero moment:

> "Wait. Make the villain secretly his sister."

Claude-side responsibility for this moment:

1. Detect it as a canon retcon.
2. Commit a canon event.
3. Mark affected panels.
4. Trigger panel regeneration.
5. Emit typed GUI events to the web app.
6. Keep Director responses non-blocking.

## 2. Parallel Ownership Rules

Claude owns these paths:

```text
apps/voice/**
apps/sidecar/**
services/**
packages/server/**
packages/providers/**
docs/agent-contract-notes.md
```

Codex owns these paths:

```text
apps/web/**
packages/shared/**
docs/demo/**
docs/assets/**
README.md
design.md
```

Shared edit rules:

1. Consume `packages/shared/**` rather than duplicating event contracts.
2. If shared contracts need changes, document the requested diff in `docs/agent-contract-notes.md`.
3. Do not rewrite `apps/web/**`.
4. Do not print `.env` values.
5. Do not commit real API keys.
6. Keep sidecar optional until the core voice/panel/retcon loop works.

## 3. Claude Feature Map

| ID | Feature | Priority | Owner | Depends on | Output |
| --- | --- | --- | --- | --- | --- |
| L01 | Voice server scaffold | P0 | Claude | shared contracts | `apps/voice` server |
| L02 | Bodhi VoiceSession | P0 | Claude | L01 | realtime voice loop |
| L03 | Director Agent | P0 | Claude | L02 | conversational orchestration |
| L04 | Event bridge to frontend | P0 | Claude | L01, shared contracts | typed WebSocket events |
| L05 | Z.AI provider routing | P0 | Claude | L01 | `LLM_PROVIDER=zai` path |
| L06 | ImageProvider abstraction | P0 | Claude | L05 | CogView/Gemini/OpenAI/Velda provider interface |
| L07 | World Agent tool | P0 | Claude | L03, L05 | `generate_world` |
| L08 | Character Agent tool | P0 | Claude | L03, L05 | `generate_characters` |
| L09 | Scene Agent tool | P0 | Claude | L03, L05 | `generate_scene` |
| L10 | Panel Agent tool | P0 | Claude | L06-L09 | `generate_panels`, `regenerate_panels` |
| L11 | Canon Agent and store | P0 | Claude | L03 | `update_canon` |
| L12 | Voice Agent tool | P1 | Claude | L03, L05 | voice direction and narration script |
| L13 | Visual reasoning tool | P1 | Claude | L05 | `look_at_scene` |
| L14 | Safety Agent checks | P1 | Claude | L03 | safety gate for user directions and prompts |
| L15 | Python sidecar scaffold | P1 | Claude | L01 | FastAPI service |
| L16 | Character RAG sidecar | P1 | Claude | L15 | ChromaDB lookup/index |
| L17 | Panel composition sidecar | P1 | Claude | L15 | Pillow compose endpoint |
| L18 | Video provider | P2 | Claude | L06, L15 | Vidu/Veo/Velda optional moment |
| L19 | OpenClaw/x402 bridge | P2 | Claude | L15 | optional provenance/mint route |
| L20 | Backend test harness | P0 | Claude | L01-L14 | unit/integration tests |
| L21 | Demo fallback and seeded outputs | P0 | Claude | L04-L11 | deterministic backend mode |

## 4. L01 - Voice Server Scaffold

Goal: create the server surface that Codex can connect to.

Expected paths:

```text
apps/voice/
  src/
    server.ts
    config.ts
    env.ts
    ws/
      client-channel.ts
      events.ts
    agents/
    tools/
    providers/
    canon/
    demo/
  package.json
  tsconfig.json
```

Requirements:

1. Load env with `dotenv`.
2. Validate required env names without printing values.
3. Start on a configurable port, default `9900`.
4. Expose a WebSocket endpoint for audio/control/events.
5. Support demo mode without external APIs.

Acceptance criteria:

1. Server starts with minimal env in demo mode.
2. Server emits `session.ready`.
3. Server handles `story.direction`.
4. Server can shut down cleanly.

## 5. L02 - Bodhi VoiceSession

Goal: wire the realtime voice backbone.

Requirements:

1. Use `bodhi-realtime-agent@0.2.0`.
2. Use Gemini Live as primary audio transport.
3. Keep Director voice active while background tools run.
4. Support fallback text event path even if microphone is unavailable.
5. Use `GOOGLE_API_KEY` for Gemini Live.

Acceptance criteria:

1. Bodhi import works.
2. VoiceSession can be constructed from config.
3. Session lifecycle events are logged without secrets.
4. Audio path can be disabled for deterministic tests.

## 6. L03 - Director Agent

Goal: implement the user-facing creative persona.

Director responsibilities:

1. Ask cinematic clarification questions.
2. Trigger background story tools.
3. Detect user interruptions.
4. Call `update_canon` for fact changes.
5. Continue speaking while tools run.
6. Emit frontend-friendly status events.

Instruction constraints:

1. Warm, decisive, cinematic.
2. No long exposition.
3. Avoid "I am running tool X" language.
4. Make the user feel like a director.
5. Preserve canon.

Acceptance criteria:

1. Given a seed story, Director triggers world/character/panel generation.
2. Given the sister-villain retcon, Director calls canon update and panel regeneration.
3. Director produces short voice-friendly responses.

## 7. L04 - Event Bridge to Frontend

Goal: make backend progress visible to Codex UI.

Use shared events:

1. `session.ready`
2. `voice.state`
3. `transcript.delta`
4. `agent.activity`
5. `world.updated`
6. `characters.updated`
7. `scene.updated`
8. `panel.updated`
9. `canon.updated`
10. `export.ready`
11. `error`

Requirements:

1. Every long-running tool emits `agent.activity` start and complete.
2. Tool failures emit fallback or error events.
3. Events must be JSON-serializable.
4. Images may be URLs, data URLs, or placeholder refs in demo mode.

Acceptance criteria:

1. Codex mock events and real events are shape-compatible.
2. UI can render partial updates as they arrive.

## 8. L05 - Z.AI Provider Routing

Goal: route reasoning through Z.AI first, with env-based fallback.

Env:

```bash
LLM_PROVIDER=zai                 # zai | google | openai
ZHIPU_API_KEY=
ZHIPU_BASE_URL=https://open.bigmodel.cn/api/paas/v4/
GOOGLE_API_KEY=
OPENAI_API_KEY=
```

Provider interface:

```ts
export interface LlmProvider {
  generateText(input: GenerateTextInput): Promise<GenerateTextOutput>;
  generateObject<T>(input: GenerateObjectInput<T>): Promise<T>;
}
```

Routing:

1. `zai`: GLM-4.6 Director, GLM-4.5-Air background agents, GLM-4.6V visual reasoning.
2. `google`: Gemini fallback.
3. `openai`: OpenAI fallback if configured.

Acceptance criteria:

1. Provider selection happens at boot.
2. Missing optional provider keys do not crash if not selected.
3. Failed primary calls can return structured fallback errors.

## 9. L06 - ImageProvider Abstraction

Goal: allow hour-1 image stack choice without rewiring agents.

Env:

```bash
IMAGE_PROVIDER=cogview           # cogview | gemini | openai | velda
IMAGE_EDIT_PROVIDER=cogview      # cogview | gemini | openai | velda
```

Interface:

```ts
export interface ImageProvider {
  generatePanel(prompt: string, opts: PanelOpts): Promise<PanelResult>;
  editPanel(prompt: string, sourceImage: string, opts: EditOpts): Promise<PanelResult>;
}
```

Implementations:

1. `CogViewProvider`
2. `GeminiImageProvider`
3. `OpenAIImageProvider`
4. `VeldaImageProvider`
5. `MockImageProvider`

Acceptance criteria:

1. `MockImageProvider` works for tests.
2. Provider can be switched by env.
3. `generatePanel` returns stable result shape.
4. If edit is unsupported, provider returns `unsupported` and caller can regenerate whole panel.

## 10. L07 - World Agent Tool

Tool: `generate_world`

Mode: background.

Input:

1. seed
2. tone
3. constraints
4. visual references if any

Output:

1. title
2. genre
3. tone
4. logline
5. rules
6. factions
7. locations
8. visual style

Acceptance criteria:

1. Emits `agent.activity`.
2. Emits `world.updated`.
3. Works in demo mode.
4. Uses structured output, not raw markdown, when possible.

## 11. L08 - Character Agent Tool

Tool: `generate_characters`

Mode: background.

Required characters:

1. failed prince / hacker monk
2. rival or shadow
3. mentor
4. villain, later retconned as sister

Output:

1. name
2. role
3. visual description
4. visual prompt suffix
5. motivation
6. secret
7. voice style
8. relationships

Acceptance criteria:

1. Emits `characters.updated`.
2. Character IDs are stable across updates.
3. Retcon can update villain relationship without replacing entire cast unless needed.

## 12. L09 - Scene Agent Tool

Tool: `generate_scene`

Mode: background.

Output:

1. scene title
2. summary
3. emotional goal
4. beats
5. camera direction
6. dialogue lines
7. panel plan

Acceptance criteria:

1. Emits `scene.updated`.
2. Produces enough detail for Panel Agent.
3. Keeps first demo to a compact four-panel scene.

## 13. L10 - Panel Agent Tool

Tools:

1. `generate_panels`
2. `regenerate_panels`

Mode: background.

Panel requirements:

1. Four panels for MVP.
2. Stable panel IDs.
3. Prompt includes locked character visual descriptors.
4. Captions and speech bubbles are returned as structured data.
5. Image provider failure returns prompt-only fallback.

Regeneration requirements:

1. Accept affected panel IDs.
2. Include canon diff in prompt.
3. Prefer edit provider if supported.
4. Regenerate whole panel if edit unsupported.

Acceptance criteria:

1. Four `panel.updated` events emit.
2. Retcon changes at least one panel payload.
3. Failures preserve old panel and mark regeneration failure.

## 14. L11 - Canon Agent and Store

Tool: `update_canon`

Mode: inline.

Responsibilities:

1. Detect entity/fact/relationship updates.
2. Append canon event.
3. Increment canon version.
4. Identify affected panels and characters.
5. Return regeneration instructions.

Store options:

1. In-memory for MVP.
2. Markdown/JSON file store if persistence is needed.
3. ChromaDB sidecar later for semantic lookup.

Hero retcon event:

```json
{
  "eventType": "twist",
  "subject": "villain",
  "predicate": "secret_sibling_of",
  "object": "protagonist",
  "description": "Villain is secretly the protagonist's sister."
}
```

Acceptance criteria:

1. Inline update returns quickly.
2. Emits `canon.updated`.
3. Marks affected panels.
4. Works deterministically in tests.

## 15. L12 - Voice Agent Tool

Tool: `generate_character_voices`

Mode: background.

Output:

1. narrator delivery notes
2. character voice styles
3. emotional tags
4. short performance script

MVP rule:

1. Start with one narrator voice.
2. Add sister-villain character voice only if stable.

Acceptance criteria:

1. Emits voice direction data.
2. Does not block panel generation.

## 16. L13 - Visual Reasoning Tool

Tool: `look_at_scene`

Mode: inline.

Purpose:

1. Interpret uploaded visual references.
2. Ground commands like "make her angrier" in current scene state.
3. Summarize current panel content for the Director.

Acceptance criteria:

1. Accepts image URL/ref and user instruction.
2. Emits a compact structured analysis.
3. Falls back gracefully if visual model unavailable.

## 17. L14 - Safety Agent Checks

Goal: reduce demo risk and unsafe outputs.

Checks:

1. Explicit sexual content.
2. Real-person likeness without consent.
3. Hate or harassment.
4. Unsafe self-harm or violent instructions.
5. Living artist imitation by name.
6. Private data leakage.

Acceptance criteria:

1. Unsafe prompt produces safe refusal or redirect.
2. Broad style descriptors are allowed.
3. Safety checks do not block normal dark fantasy story content.

## 18. L15 - Python Sidecar Scaffold

Goal: optional service for specialized tasks after core loop works.

Expected paths:

```text
apps/sidecar/
  src/
    main.py
    models.py
    routes/
      characters.py
      panels.py
      video.py
      mint.py
    rag/
    compose/
  pyproject.toml
```

Endpoints:

1. `GET /health`
2. `POST /characters/index`
3. `POST /characters/lookup`
4. `POST /panels/compose`
5. `POST /video/generate`
6. `GET /video/status/{job_id}`
7. `POST /mint/finalize`

Acceptance criteria:

1. Sidecar starts with `uv`.
2. `/health` returns OK.
3. Voice server can run without sidecar by stubbing sidecar calls.

## 19. L16 - Character RAG Sidecar

Goal: improve character consistency.

Requirements:

1. Index character descriptions.
2. Retrieve relevant characters for a scene.
3. Return stable character IDs and visual prompt suffixes.

Acceptance criteria:

1. Can index seeded characters.
2. Lookup returns protagonist and sister-villain for rooftop scene.
3. If ChromaDB unavailable, returns deterministic fallback.

## 20. L17 - Panel Composition Sidecar

Goal: create export-ready panels.

Responsibilities:

1. Compose generated image with captions.
2. Overlay speech bubbles.
3. Produce composed image URL/path.
4. Support fallback text-only panel output.

Acceptance criteria:

1. `/panels/compose` accepts one panel payload.
2. Returns composed image reference.
3. Does not fail if image URL is missing; creates placeholder panel.

## 21. L18 - Video Provider

Goal: optional climactic moment.

Providers:

1. Vidu2 Reference primary.
2. Veo/Gemini fallback if configured.
3. Velda GPU pre-render fallback.

Rules:

1. Never block the core demo.
2. Start generation early if used.
3. Show pre-generated result if live job is slow.

Acceptance criteria:

1. `generate_video_moment` returns job ID or fallback artifact.
2. UI can show "video pending" without breaking.

## 22. L19 - OpenClaw/x402 Bridge

Goal: optional provenance layer.

Responsibilities:

1. Serialize final story artifact.
2. Attach authorship and canon event log.
3. Call OpenClaw skill or x402 flow if available.
4. Return artifact URL and optional transaction hash.

MVP fallback:

1. Return local provenance log.
2. Show "mint-ready" state if live chain fails.

Acceptance criteria:

1. `mint_film_artifact` never blocks export card.
2. Failure degrades to provenance log.
3. No private keys are logged.

## 23. L20 - Backend Test Harness

Required tests:

1. Config/env validation.
2. Provider selection.
3. Mock LLM provider.
4. Mock image provider.
5. Canon retcon logic.
6. Tool event emission.
7. WebSocket event shape.
8. Sidecar health if built.

Acceptance criteria:

1. Tests run without real API keys.
2. Mock demo flow is deterministic.
3. Retcon test verifies affected panel IDs.

## 24. L21 - Demo Fallback and Seeded Outputs

Goal: backend can drive demo without live APIs.

Seeded outputs:

1. World: future Seoul cyber-monastic city.
2. Characters: failed prince, sister-villain, mentor, rival.
3. Scene: rooftop confrontation.
4. Panels: four prompt/image placeholders.
5. Canon: sister retcon.

Acceptance criteria:

1. `DEMO_MODE=true` produces complete event stream.
2. Codex UI receives same event shapes as live mode.
3. Demo mode can be used for Playwright tests.

## 25. Claude Integration Contract With Codex

Claude provides:

1. WebSocket endpoint.
2. Event stream using shared types.
3. Background tool status events.
4. Demo mode event stream.
5. Backend fallbacks for missing providers.

Codex provides:

1. Shared event contracts.
2. UI consumption of partial events.
3. Mock event stream for local frontend dev.
4. Clear contract change requests.

## 26. Claude Build Order

Build in this order:

1. L01 voice server scaffold.
2. L04 event bridge.
3. L21 demo event stream.
4. L11 canon logic.
5. L05 LLM provider routing.
6. L07 world tool.
7. L08 character tool.
8. L09 scene tool.
9. L06 image provider abstraction.
10. L10 panel tools.
11. L03 Director Agent.
12. L02 Bodhi VoiceSession.
13. L12 voice direction.
14. L13 visual reasoning.
15. L14 safety.
16. L15 sidecar scaffold.
17. L16-L19 optional advanced pieces.
18. L20 tests throughout.

## 27. Claude Definition of Done

Claude work is done when:

1. Voice server starts in demo mode.
2. WebSocket emits typed events.
3. Seeded demo flow drives Codex UI.
4. Canon retcon updates affected panels.
5. Z.AI provider path is implemented or cleanly stubbed.
6. ImageProvider abstraction has mock plus at least one real provider path.
7. Bodhi VoiceSession is wired or clearly isolated behind a feature flag.
8. Backend tests pass without real secrets.
9. Optional sidecar endpoints are either implemented or documented as deferred.
10. No secrets are logged or committed.
