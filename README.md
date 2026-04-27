# STORYBORN

## Banner Like Image

![STORYBORN banner](docs/assets/storyborn-banner.svg)

## Short Description

**STORYBORN** is a voice-first co-creation studio where you direct a manhwa cinematic world by talking to it.

You speak a story idea like:

> Make a dark fantasy manhwa about a failed prince who becomes a hacker monk in future Seoul.

An embodied AI Director, rendered as a SpatialReal avatar with face and voice, responds in real time. While the Director keeps the conversation alive, named background agents generate the world, characters, panels, voices, and canon memory in parallel. You can interrupt at any moment:

> Wait. Make the villain secretly his sister.

The Canon agent updates the relationship graph, the Panel agent regenerates affected manhwa panels, and the Director keeps talking while the world changes live.

The final output is a shareable episode card, and optionally a remixable open-source artifact with on-chain attribution rails.

## Live Web Studio

The Codex-owned web studio lives in `apps/web` and starts on port `3002`:

```bash
pnpm install --frozen-lockfile
pnpm dev:web
```

The browser client is live-only. It does not seed a demo story, fabricate transcript lines, or render fake panels when the backend is missing. Configure `NEXT_PUBLIC_VOICE_WS_URL` to a real Storyborn voice WebSocket, then stream real server events that satisfy `packages/shared/src/events.ts`.

Open-source anime/panel generation adapters should be implemented on the backend side and reported through real `panel.updated` events. Supported shared provider keys include `comfyui`, `diffusers`, `diffsynth-studio`, `automatic1111`, `sd-webui-controlnet`, and `fooocus`. See `docs/demo/REAL_BACKEND_REQUIREMENTS.md` for the event flow and repository targets.

## Problem

Creative AI tools are powerful, but most of them still behave like isolated prompt boxes.

Current story, comic, and video-generation workflows usually have these problems:

1. They produce static outputs instead of living worlds.
2. They block the user while long-running generation tasks complete.
3. They lose continuity when the user changes a fact or adds a twist.
4. They split writing, images, voice, animation, and memory across separate tools.
5. They make authorship and remix provenance hard to track.
6. They feel like operating software, not directing a cinematic world.

Creators need a real-time creative studio where story, image, voice, canon, and provenance are part of the same live experience.

## Why now?

STORYBORN is possible now because several technical primitives have matured at the same time:

1. **Realtime voice agents** can stay conversational while background agents run long tasks.
2. **SpatialReal avatars** make an AI Director feel embodied instead of like a text chatbot.
3. **Z.AI GLM models** can handle reasoning, vision, story generation, and multimodal workflows.
4. **High-concurrency image generation** makes multi-panel scene generation plausible during a live demo.
5. **Bodhi background subagents** allow the Director to keep speaking while world, character, panel, voice, and canon agents work in parallel.
6. **Provider abstraction** makes it possible to survive demo risk by switching image or reasoning providers without rewriting the app.
7. **OpenClaw and x402-style rails** make provenance and remix attribution possible for generated artifacts.
8. **Velda AI GPU access** gives the team a quality-mode fallback for backup panels, cover art, or local image workflows.

## What needs to be solved?

The core challenge is making generated media feel like an interruptible, consistent, embodied story world.

STORYBORN needs to solve:

1. **Continuous voice interaction:** the user should talk naturally and interrupt at any time.
2. **Embodied direction:** the AI Director needs a face, voice, and expressive presence.
3. **Parallel creative work:** worldbuilding, character design, panel generation, voice direction, and canon updates should happen at the same time.
4. **Canon consistency:** when the user changes a fact, every affected relationship, panel, and line of dialogue must update coherently.
5. **Visible progress:** the UI must show agents working, not hide generation behind a spinner.
6. **Manhwa output:** the generated scene must look like a cinematic comic, not just text or raw prompts.
7. **Demo reliability:** the build needs fallbacks for model latency, image quality, and live voice failures.
8. **Attribution:** the final artifact should preserve authorship and remix lineage.

## What is our solution?

STORYBORN is a live cinematic world engine built around an AI Director and parallel creative agents.

The user speaks. The Director responds. Behind the scenes:

1. **World Agent** creates the setting, factions, rules, power system, and conflict engine.
2. **Character Agent** creates the protagonist, rival, mentor, villain, secrets, motivations, and visual descriptions.
3. **Panel Agent** creates image prompts, camera direction, captions, speech bubbles, and regenerated panels.
4. **Voice Agent** creates narrator delivery, character voice styles, and emotional performance tags.
5. **Canon Agent** tracks facts, retcons, relationships, rules, timeline events, and affected panels.
6. **Safety Agent** checks unsafe content, real-person likeness issues, and risky style imitation.

The Director never has to go silent while the slow parts happen. Bodhi background tools let the system generate panels, voices, and canon updates while the Director continues the conversation.

## Why our solution

STORYBORN is designed around the actual judge-visible moment:

> The user changes the story by voice, and the world changes live.

This makes the product stronger than a normal comic generator because:

1. **Voice is the interface:** no prompt-box workflow is required for the hero demo.
2. **The Director is embodied:** SpatialReal is not decorative; it is the user's creative collaborator.
3. **Agents are visible:** the activity feed shows World, Character, Panel, Voice, and Canon agents working.
4. **Canon is load-bearing:** the "villain is secretly his sister" retcon updates memory, relationships, dialogue, and panels.
5. **Image generation is resilient:** CogView is primary for Z.AI alignment, with Gemini/OpenAI/Velda fallbacks if needed.
6. **The crypto layer is focused:** provenance and attribution support remixable worlds without distracting from the core creative demo.
7. **One demo hits multiple tracks:** AI Native, Voice & Vision, Voice AI, Z.AI, Crypto & Agents, and sponsor prizes are all served by the same product rather than separate add-ons.

## What are we doign?

We are building a working hackathon MVP of STORYBORN.

The MVP flow:

1. Open the web studio.
2. Show a SpatialReal AI Director.
3. Let the user speak a story seed.
4. Run the Bodhi realtime voice loop.
5. Trigger World, Character, Panel, Voice, and Canon agents.
6. Generate a four-panel manhwa scene.
7. Show canon timeline and agent activity.
8. Let the user interrupt with a retcon.
9. Regenerate affected panels and dialogue.
10. Export a shareable episode card.

The planned hero story:

> A failed prince becomes a hacker monk in future Seoul.

The planned hero retcon:

> Make the villain secretly his sister.

That single moment demonstrates live voice, embodiment, agent parallelism, canon memory, image generation, and story evolution.

## Architecture diagram which will be a svg image attached in the readme

![STORYBORN architecture diagram](docs/assets/architecture.svg)

High-level flow:

1. The browser captures voice, visual references, and user direction.
2. The Next.js studio renders the avatar, panels, canon timeline, transcript, and agent activity feed.
3. The Bodhi voice server manages realtime audio, the Director Agent, tool calls, and background subagents.
4. Story agents call Z.AI models through provider abstractions.
5. The optional Python sidecar handles ChromaDB character RAG, Pillow panel composition, Vidu jobs, and OpenClaw/x402 minting.
6. Velda AI GPU can generate backup or quality-mode images.
7. The final artifact is exported as a shareable episode card, with optional provenance and attribution metadata.

## What are we using for this creation.

Core stack:

| Layer | Choice | Why |
| --- | --- | --- |
| Frontend | Next.js App Router, React, TypeScript | Fast product UI and strong app structure |
| Styling | Tailwind CSS, shadcn/ui | Fast polished interface with accessible primitives |
| Avatar | `@spatialwalk/avatarkit` / SpatialReal | Embodied AI Director |
| Canvas | `react-konva`, `konva` | Manhwa panel layout and visual composition |
| Speech bubbles | `comicaljs` or simple overlays | Faster comic bubble rendering |
| Voice orchestration | `bodhi-realtime-agent` | Full-duplex voice and background tools |
| Realtime transport | Gemini Live through Bodhi | Low-latency voice path |
| Reasoning models | Z.AI GLM models through `zhipu-ai-provider` | Sponsor-aligned Director and background agents |
| Image generation | CogView primary, Gemini/OpenAI/Velda fallback | Live panels with demo survival strategy |
| Sidecar | Python FastAPI | RAG, image composition, video jobs, mint bridge |
| RAG | ChromaDB | Character consistency and canon lookup |
| Image composition | Pillow | Captions, bubbles, panel export |
| Video | Vidu2 Reference, optional Velda/Gemini fallback | One climactic animated moment |
| Provenance | OpenClaw, x402, Base Sepolia | Remix attribution and optional royalty rails |
| GPU fallback | Velda AI GPU | Backup assets and quality-mode generation |

Provider switches:

```bash
LLM_PROVIDER=zai                 # zai | google | openai
IMAGE_PROVIDER=cogview           # cogview | gemini | openai | velda
IMAGE_EDIT_PROVIDER=cogview      # cogview | gemini | openai | velda
VIDEO_PROVIDER=vidu              # vidu | veo | velda
```

## Sponsors used

| Sponsor / platform | How it is used |
| --- | --- |
| SpatialReal | Embodied AI Director avatar with face, presence, and expressive interaction |
| BodhiAgent / Bodhi realtime agent | Full-duplex voice loop, Director Agent, background subagents, and live interruption |
| Z.AI | GLM reasoning, GLM vision, CogView panels, and Vidu video path |
| Voice AI sponsor track | Voice-first interaction and interruptible story direction |
| OpenClaw | Optional agentic mint/provenance bridge |
| x402 | Optional attribution and royalty rails for remixable artifacts |
| Base Sepolia | Optional demo chain for attribution and provenance events |
| Velda AI | Optional GPU fallback for quality-mode panels, covers, and backup assets |

## Tracks targeted

| Track | Why STORYBORN fits |
| --- | --- |
| AI Native x New Species | STORYBORN creates a living film format: co-authored, interruptible, persistent, and canon-aware |
| Voice & Vision | The interface is voice plus an embodied SpatialReal Director; vision grounds references and scene changes |
| Voice AI Award | The user directs by speaking; the Director keeps talking while background agents work |
| Z.AI Award | The primary creative pipeline uses GLM reasoning, GLM vision, CogView panels, and optional Vidu video |
| Crypto & Agents / GCC | Provenance logs and optional x402/OpenClaw rails make story artifacts remixable and attribution-aware |
| SpatialReal sponsor prize | The avatar is the user's creative collaborator, not a decorative widget |
| BodhiAgent sponsor prize | Background agents are central to the core interaction model |

## Technologies used

Frontend:

| Technology | Purpose |
| --- | --- |
| Next.js | App Router web studio |
| React | Interactive UI |
| TypeScript | Shared types and safer agent contracts |
| Tailwind CSS | Styling |
| shadcn/ui | UI primitives |
| `@spatialwalk/avatarkit` | SpatialReal avatar integration |
| `react-konva` / `konva` | Manhwa panel canvas |
| `comicaljs` | Speech bubble rendering |
| Zustand or React state | Studio state management |

Voice and agents:

| Technology | Purpose |
| --- | --- |
| Node.js >= 22 | Required runtime for Bodhi |
| pnpm | Package manager |
| `bodhi-realtime-agent` | Realtime voice session and background tools |
| Gemini Live | Audio transport |
| `zhipu-ai-provider` | Z.AI provider for the AI SDK |
| Zod | Tool schemas and runtime validation |
| WebSocket | Browser to voice-server audio and GUI events |

AI and media:

| Technology | Purpose |
| --- | --- |
| Z.AI GLM-4.6 | Director reasoning |
| Z.AI GLM-4.5-Air | Background story agents |
| Z.AI GLM-4.6V | Visual reasoning |
| CogView-4 | Primary manhwa panel generation |
| Vidu2 Reference | Optional short animated scene |
| Gemini image models | Fallback image generation/editing |
| OpenAI image models | Last-resort image generation/editing |
| Velda AI GPU | Backup and quality-mode generation |

Backend and sidecar:

| Technology | Purpose |
| --- | --- |
| FastAPI | Optional Python sidecar |
| ChromaDB | Character consistency RAG |
| Pillow | Panel composition and dialogue overlays |
| httpx | Async model and service calls |
| python-dotenv | Environment loading |
| OpenClaw | Optional mint/provenance agent bridge |
| x402 | Optional attribution and payment rails |

## Any other infomration you think is important here.

### Core demo acceptance criteria

The MVP is successful if a judge can:

1. Speak a story idea.
2. Hear the AI Director respond naturally.
3. See background agents working.
4. See a world and characters generated.
5. See four manhwa panels generated.
6. Interrupt and change a major story fact.
7. See canon update live.
8. Hear narration or character voice.
9. Export or share the episode.

### Agent system

| Agent | Responsibility |
| --- | --- |
| Director Agent | User-facing voice persona, cinematic questions, interruptions, tool orchestration |
| World Agent | Genre, setting, factions, locations, rules, conflict engine |
| Character Agent | Cast, motivations, secrets, relationships, visual design |
| Panel Agent | Image prompts, panel layout, camera direction, captions, speech bubbles |
| Voice Agent | Narrator delivery, character voice style, emotional tags |
| Canon Agent | Facts, retcons, relationship changes, timeline events, affected panels |
| Safety Agent | Content checks, real-person likeness checks, style and copyright risk |

### Canon retcon flow

1. User says: "Wait. Make the villain secretly his sister."
2. Director classifies the utterance as a canon retcon.
3. `update_canon` runs inline.
4. Canon Agent commits the relationship change.
5. The system identifies affected characters, dialogue, and panels.
6. `regenerate_panels` runs in the background.
7. The Director keeps talking while new panels arrive.
8. The UI shows the updated canon event and regenerated panels.

### Provider strategy

STORYBORN is Z.AI-first, but not brittle.

Hour-1 image decision:

1. Try CogView-4 for three manhwa-style panels.
2. If quality is strong, use `IMAGE_PROVIDER=cogview`.
3. If weak, try Gemini image.
4. If Gemini is weak, try OpenAI image.
5. If APIs are unreliable, use Velda GPU or pre-generated panels.

Retcon decision:

1. Try editing one generated panel.
2. If CogView edits work, stay all-Z.AI.
3. If CogView generation works but edits do not, use CogView for generation and Gemini/OpenAI/Velda for edited panels.
4. If edits are unreliable everywhere, regenerate whole affected panels.

### Environment variables

Do not commit real secrets.

Expected variables:

```bash
ZAI_API_KEY=
ZAI_API_KEY_1=
ZAI_API_KEY_2=
ZAI_API_KEY_3=
ZAI_API_KEY_4=
ZAI_API_KEY_5=
GOOGLE_API_KEY=
OPENAI_API_KEY=
SPATIALREAL_APP_ID=
SPATIALREAL_API_KEY=
LLM_PROVIDER=zai
IMAGE_PROVIDER=cogview
IMAGE_EDIT_PROVIDER=cogview
VIDEO_PROVIDER=vidu
SIDECAR_URL=http://localhost:8000
NEXT_PUBLIC_VOICE_WS_URL=ws://localhost:9900
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SPATIALREAL_APP_ID=
NEXT_PUBLIC_SPATIALREAL_AVATAR_ID=
VELDA_GPU_ENDPOINT=
VELDA_GPU_API_KEY=
```

Z.AI key policy:

1. `ZAI_API_KEY_1` through `ZAI_API_KEY_4` are primary keys.
2. `ZAI_API_KEY_5` is fallback.
3. `ZAI_API_KEY` is a compatibility alias for key 1.

### Build phases

1. Derisk Bodhi, Z.AI, SpatialReal, and image generation.
2. Build the Next.js studio shell.
3. Wire the Bodhi voice loop.
4. Implement Director, World, Character, Panel, Voice, and Canon agents.
5. Generate and render four manhwa panels.
6. Implement the canon retcon moment.
7. Add export/share card.
8. Add optional SpatialReal polish, Vidu, x402, or Velda quality-mode assets.
9. Record a backup demo video.

### Risk management

| Risk | Mitigation |
| --- | --- |
| CogView image quality is weak | Switch image provider or use Velda/pre-generated panels |
| Retcon edits fail | Regenerate whole affected panels |
| Voice disconnects | Keep text fallback and backup recording |
| SpatialReal integration takes too long | Use a visible placeholder until SDK works |
| Z.AI latency spikes | Rotate Z.AI keys or set `LLM_PROVIDER=google` |
| Crypto flow fails | Show provenance log and make x402 optional |
| Python sidecar slows the team | Stub sidecar routes until core demo works |

### Safety and trust

STORYBORN should not generate explicit sexual content, hate or harassment, real-person likenesses without consent, or unsafe self-harm/violent instruction details. It should avoid imitating living artists by name and should mark outputs as AI-generated.

### Project status

Current repository status:

1. `.env` exists with Z.AI and SpatialReal variables.
2. `bodhi-realtime-agent`, `@anthropic-ai/claude-agent-sdk`, and `zod` are installed.
3. `spec.md` is the final product and technical source of truth.
4. This README explains the product, architecture, sponsors, tracks, and implementation plan.
