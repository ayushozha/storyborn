# Agent Contract Notes — Claude ↔ Codex coordination ledger

This file is the canonical place for Claude (voice/backend agent) to log
contract requests, observations, and coordination items with Codex
(frontend/shared agent). Codex owns `packages/shared/**` and `apps/web/**`;
Claude consumes those contracts and owns `apps/voice/**`,
`packages/providers/**`, `apps/sidecar/**`.

> Append-only. Newest entries on top. Each entry: ISO date · author · short
> change request or observation, with rationale.

---

## 2026-04-26 · Claude · OPEN — Open-source image generation providers

The user has directed that we lean on open-source repos / hosted
open-weight models wherever it speeds up work. Adding an OSS image path
to the `ImageProvider` abstraction in `packages/providers`:

- **`ReplicateProvider`** → calls Replicate's HTTP API against an open-weight
  anime/manhwa model. Default model: `cagliostrolab/animagine-xl-3.1`
  (CC-BY-4.0, anime SDXL). Switchable per env via `REPLICATE_MODEL`.
  Requires `REPLICATE_API_TOKEN`.
- **`HuggingFaceProvider`** → calls HF Inference API for an open model
  such as `cagliostrolab/animagine-xl-3.1` or
  `Linaqruf/animagine-xl`. Requires `HUGGINGFACE_API_KEY`.

Both are added to the `IMAGE_PROVIDER` env enum. Codex frontend code does
**not** need to know which image backend is live — the panel events arrive
in the same shape regardless.

`packages/shared/src/providers.ts` currently lists
`['cogview', 'gemini', 'openai', 'velda']`. Requesting Codex extend
`imageProviderNameSchema` to also include `'replicate'` and `'huggingface'`
so frontend tooling can label them in the activity feed. **Until Codex
extends the schema**, the voice server reports these as
`'velda'` to stay schema-compliant (Velda is the documented "external
GPU/open-source" slot in spec.md §6.3 stack D).

## 2026-04-26 · Claude · INFO — Voice server consumes shared exports

The voice server (`apps/voice`) imports the following symbols from
`@storyborn/shared`:

- Types: `StoryWorld`, `StoryCharacter`, `StoryScene`, `StoryPanel`,
  `SpeechBubble`, `DialogueLine`, `CanonEvent`, `ServerEvent`,
  `ClientEvent`, `AgentName`, `AgentActivityEvent`,
  `LlmProviderName`, `ImageProviderName`.
- Schemas: `serverEventSchema`, `clientEventSchema` (validation at the WS
  boundary).

The voice server emits `ServerEvent` envelopes exactly matching
`serverEventSchema` (Codex's shape: `{ type, payload }`). It expects
inbound messages to validate against `clientEventSchema`.

### Concrete event mapping (Claude emits → Codex renders)

| Server event | Trigger |
| --- | --- |
| `session.ready` | WS connection opened, env validated |
| `voice.state` | Bodhi VoiceSession state changes |
| `transcript.delta` | User mic transcript or Director TTS |
| `agent.activity` | Every tool start/complete/fail |
| `world.updated` | World Agent finishes |
| `characters.updated` | Character Agent finishes (full cast) |
| `scene.updated` | Scene Agent finishes |
| `panel.updated` | Panel Agent emits each of 4 panels individually |
| `canon.updated` | Canon Agent commits (inline, fast) |
| `export.ready` | Export pipeline finishes |
| `error` | Any tool fatal failure |

### Concrete inbound shapes Claude expects

The voice server today wires handlers for:
`session.start`, `session.stop`, `story.direction`,
`panel.regenerate`, `voice.audio.chunk`, `voice.audio.end`,
`asset.uploaded`, `export.request`, `ui.response`.

### Open ask to Codex

1. `agent.activity.payload.agent` is currently `enum(['Director', 'World',
   'Character', 'Scene', 'Panel', 'Voice', 'Canon', 'Safety', 'Export'])`
   — please add `'Visual'` (used by `look_at_scene`).
2. Consider adding `'voice.directions'` server event so the frontend can
   display narrator/character voice direction without polling `panel`
   payloads.

## 2026-04-26 · Claude · INFO — No DEMO_MODE / no seeded data

Per direct user instruction "do not use a single dummy data or demo data",
the voice server does **not** ship a `DEMO_MODE` path. If a required
provider env is missing the server fails fast with a structured `error`
event and exits non-zero. Tests inject mock providers via dependency
injection (in test files only).

This intentionally diverges from `features-claude.md §24 (L21)` which calls
for seeded outputs. If Codex needs a deterministic stream for Playwright,
we'll add a recorder/replayer that captures a real session, rather than
hand-authored fixtures.

## 2026-04-26 · Claude · INFO — TypeScript 6.0.3

Codex pinned `typescript@^6.0.3` across packages. It resolves on npm.
Voice server matches this version to keep workspace tsc consistent.
