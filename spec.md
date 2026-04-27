# STORYBORN Specification

> Real-time cinematic worlds that talk back.

STORYBORN is a voice-first cinematic world engine where a user speaks a story into existence, an embodied SpatialReal AI Director responds with voice and facial presence, Bodhi background agents build the world in parallel, and Z.AI generates manhwa-style panels, character voices, canon memory, and shareable story artifacts.

One-line pitch:

**Speak a world into existence. Watch it become a living cinematic story.**

This is the single source of truth for the hackathon build. It combines the product vision, implementation plan, current package checks from this workspace, provider fallback strategy, and the Velda AI GPU fallback option.

## 1. Product Vision

STORYBORN is not a prompt box. It is a live creative studio.

The user acts like a director. The AI acts like a responsive production team. The story evolves when the user interrupts, changes direction, uploads a visual reference, or adds a twist. Every world has memory, characters, canon, voice, mood, provenance, and an evolving episode history.

The new species claim:

**A living film: a piece of media that talks back, remembers canon, and keeps changing with the audience.**

## 2. Hackathon Strategy

### 2.1 Target Tracks

| Track | STORYBORN angle | Load-bearing demo element |
| --- | --- | --- |
| AI Native x New Species | Living film as a new content format | Canon Agent plus interruptible multi-agent generation |
| Voice & Vision | Voice input plus embodied SpatialReal Director | Full-duplex Bodhi voice loop and avatar presence |
| Z.AI Award | Z.AI powers story, vision, image, and optional video | GLM model routing plus CogView panels |
| Voice AI Award | The whole app is directed by speech | Voice never blocks while background agents run |
| Crypto & Agents / GCC | Provenance and forkable story artifacts | Attribution log first; x402 mint as optional final polish |
| SpatialReal / Bodhi sponsor prizes | Sponsor tech is central, not decorative | SpatialReal Director plus Bodhi background tools |

### 2.2 Positioning

Before AI, films were made for audiences. With STORYBORN, stories are made with audiences. Every viewer becomes a director, every character gets a voice, and every world can evolve live.

### 2.3 Why This Could Not Exist Before

1. Bodhi-style realtime voice agents can keep speaking while background agents do long-running work.
2. SpatialReal-style embodied avatars make the Director feel present instead of like a prompt box.
3. High-concurrency image generation makes multi-panel live generation plausible.
4. Canon memory and provenance rails turn a generated scene into an evolving story artifact.

## 3. Primary User Experience

### 3.1 Demo Flow

1. User opens STORYBORN.
2. SpatialReal AI Director appears in the studio UI.
3. User speaks a story idea.
4. Bodhi keeps the voice conversation alive.
5. Background agents generate the world, characters, scene, panel prompts, dialogue, and canon events.
6. Four manhwa panels appear in the story canvas.
7. Narration or character voice performs the dialogue.
8. User interrupts and changes a major story fact.
9. Canon Agent updates world memory.
10. Affected panels and dialogue regenerate with the new canon.
11. User exports a shareable episode card or optional trailer/mint artifact.

### 3.2 Hero Demo Script

User:

> Make a dark fantasy manhwa about a failed prince who becomes a hacker monk in future Seoul.

AI Director:

> Beautiful. I am building tragic cyberpunk Seoul, casting the prince and his shadow, and drafting the opening rooftop. While that runs, should the prince seek revenge or forgiveness?

User:

> Revenge, but make him lonely.

System generates:

1. World bible
2. Character cards
3. Four manhwa panels
4. Dialogue
5. Narration
6. Canon timeline

User interrupts:

> Wait. Make the villain secretly his sister.

AI Director:

> That changes the emotional core. I will rewrite the betrayal into a family wound.

System updates:

1. Character relationship graph
2. Canon timeline
3. Dialogue
4. Panel prompts
5. Affected panels
6. Voice performance script

## 4. MVP Scope

### 4.1 Must Build

1. Next.js web app with a polished cinematic studio UI.
2. SpatialReal avatar embedded as the AI Director.
3. Bodhi realtime voice loop.
4. Background story agents for world, characters, scene, panels, voice, and canon.
5. Z.AI powered model calls for story generation, vision, image generation, and optional video.
6. Four-panel manhwa scene generation.
7. Narrated dialogue or character voice direction.
8. Canon timeline that updates when the user changes the story.
9. Shareable episode page or export card.

### 4.2 Should Build

1. Visual reference upload.
2. Panel regeneration after interruption.
3. Character relationship graph.
4. Short cinematic trailer export.
5. Creator provenance event log.
6. Pre-generated backup demo assets.

### 4.3 Optional Wow Moments

1. Character agent transfer where the sister-villain speaks in her own voice.
2. Vidu2 Reference short animated moment.
3. x402/Base Sepolia mint or provenance record.
4. Velda AI GPU quality-mode generation for backup panels.

### 4.4 Do Not Build During Hackathon

1. Full movie generation.
2. Multiplayer world governance.
3. Full on-chain marketplace.
4. Complex video editing timeline.
5. Advanced character consistency training.
6. Long-term social network.

## 5. Final Technology Choices

Use this section as the implementation source of truth. It keeps the technical spine from the stronger engineering spec, but corrects package names and keeps the build focused on the live demo.

### 5.1 Frontend

| Layer | Choice | Notes |
| --- | --- | --- |
| Framework | Next.js 15.x App Router | Product target; Next 16 is acceptable only if scaffolded cleanly |
| Runtime | React 19.x | Current registry check showed `react@19.2.5` |
| Language | TypeScript | Strict mode |
| Styling | Tailwind CSS 4.x | Current registry check showed `tailwindcss@4.2.4` |
| Components | shadcn/ui | Current registry check showed `shadcn@4.5.0` |
| Avatar | `@spatialwalk/avatarkit` | `@spatialwalk/avatar-kit-web` was not found on npm |
| Panel canvas | `react-konva` + `konva` | Current checks: `react-konva@19.2.3`, `konva@10.2.5` |
| Speech bubbles | `comicaljs` | Avoid custom bubble geometry |
| State | Zustand or colocated React state | Keep simple for MVP |
| Optional trailer | Remotion | Use only after core demo works |

### 5.2 Voice and Agent Server

| Layer | Choice | Notes |
| --- | --- | --- |
| Runtime | Node.js >= 22 | Required by Bodhi |
| Package manager | pnpm | Already in workspace |
| Realtime voice orchestration | `bodhi-realtime-agent@0.2.0` | Already installed natively |
| Main live transport | Gemini Live via `@ai-sdk/google` | Bodhi default path |
| Z.AI provider | `zhipu-ai-provider` | Vercel AI SDK provider for Z.AI/GLM |
| Tool schemas | `zod@3.25.76` | Bodhi converter uses Zod 3 internals |
| Logging | pino or console for MVP | Structured logs if time permits |

### 5.3 AI Service Strategy

Architectural target: a Python/FastAPI sidecar backs the Node voice server for character-consistency RAG, panel composition, Vidu jobs, and the OpenClaw/x402 bridge.

Critical-path rule: start Node/TypeScript-first and stub the sidecar boundaries until the voice loop, panel generation, and canon retcon work. Add Python only where it saves time or unlocks a required sponsor/demo feature.

Use Python/FastAPI for:

1. Panel composition with Pillow.
2. Vidu/video job orchestration.
3. Character-consistency RAG with ChromaDB.
4. x402/OpenClaw bridge code if a Python SDK path is faster.

Python 3.14.3 and `uv` are available on this machine, so the sidecar is viable. It should not block the first working demo.

### 5.4 Velda AI GPU

Treat the Velda AI GPU as an accelerator and fallback, not the live demo default.

Best uses:

1. Pre-generate high-quality backup manhwa panels.
2. Run a ComfyUI, Flux, SDXL, or similar local image workflow if Z.AI image quality is weak.
3. Produce a quality-mode cover image or trailer frames.
4. Run local embeddings or visual consistency experiments if APIs are slow.

Do not put Velda in the critical live path unless it is already provisioned, stable, and callable from the app.

## 6. Model and Provider Routing

Use Z.AI as the primary creative model stack for prize alignment, but implement provider switches so the team can survive API latency, image quality issues, or edit limitations during the hackathon.

### 6.1 Realtime Audio

| Job | Primary | Fallback |
| --- | --- | --- |
| Full-duplex voice transport | Gemini Live through Bodhi | OpenAI Realtime if wired |
| Speech recognition | Gemini Live/Bodhi path | GLM ASR only if required |

Bodhi can use Gemini Live for the realtime audio channel even when Director reasoning and background agents call Z.AI models.

### 6.2 Reasoning and Language

| Layer | Primary Z.AI | Fallback 1 | Fallback 2 |
| --- | --- | --- | --- |
| Director reasoning | `glm-4.6` | `gemini-2.5-pro` | OpenAI high-quality model if configured |
| Background agents | `glm-4.5-air` | `gemini-2.5-flash` | OpenAI fast model if configured |
| Background overflow | `glm-4-plus` | `gemini-2.5-flash-lite` | OpenAI nano/mini model if configured |
| Visual reasoning | `glm-4.6v` | Gemini multimodal | OpenAI multimodal if configured |
| Long canon context | long-context GLM model if available | Summarized canon store | Vector/RAG sidecar |

### 6.3 Image Generation Stacks

Pick one primary image stack during hour 1. Do not keep rewriting the app for multiple image APIs; hide providers behind one `ImageProvider` interface.

**Stack A: Z.AI CogView-4, preferred for sponsor alignment**

| Use | Model | Notes |
| --- | --- | --- |
| Live manhwa panel generation | `cogview-4-250304` | High concurrency for four-panel scenes |
| Retcon editing | Limited | If edits are weak, use Gemini/OpenAI only for edited panels |

Pros: strongest Z.AI Award narrative and high parallelism. Risk: panel editing and manhwa style must be tested immediately.

**Stack B: Gemini image fallback**

| Use | Model | Notes |
| --- | --- | --- |
| Panel generation | Gemini image model if available | Strong reference-image and character-consistency path |
| Retcon editing | Gemini image editing model if available | Better for "change this character" edits |
| Character references | Multimodal reference images | Useful for consistent cast design |

Pros: already adjacent to Bodhi/Gemini Live and likely strong for reference workflows. Risk: weaker Z.AI image prize story.

**Stack C: OpenAI image fallback**

| Use | Model | Notes |
| --- | --- | --- |
| Panel generation | configured OpenAI image model | Use only if Z.AI/Gemini image quality fails |
| Retcon editing | configured OpenAI image edit path | Useful for true edit/inpaint semantics |

Pros: reliable fallback. Risk: poor sponsor alignment, so avoid unless needed.

**Stack D: Velda AI GPU quality mode**

Use Velda for backup assets, cover images, or local ComfyUI/Flux/SDXL-style workflows. Do not put it in the live critical path unless already stable.

### 6.4 Video Generation

| Primary | Fallback | Rule |
| --- | --- | --- |
| `vidu2-reference` | Veo/Gemini video if accessible | Single climactic moment only |
| Velda GPU render | Pre-generated backup only | Use for quality-mode trailer frames |

Video is optional. Generate it proactively in the background or show a pre-generated result.

### 6.5 Hour-1 Decision Tree

```text
Image derisking:
1. Generate 3 manhwa-style panels with CogView-4.
   If convincing, set IMAGE_PROVIDER=cogview.
2. If CogView quality is weak, generate 3 panels with Gemini image.
   If convincing, set IMAGE_PROVIDER=gemini.
3. If both fail, test OpenAI image.
   If this works, set IMAGE_PROVIDER=openai and accept weaker sponsor alignment.
4. If all API image routes fail or are too slow, use Velda/pre-generated panels.

Retcon derisking:
1. Take a generated panel.
2. Try "change the villain to a young woman."
3. If CogView edits work, stay all-Z.AI.
4. If CogView edits fail but Gemini/OpenAI edits work, use CogView for generation and Gemini/OpenAI for edits.
5. If edits are unreliable, fake retcon by regenerating whole affected panels.
```

### 6.6 Provider Interface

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
4. `VeldaImageProvider` if the GPU endpoint is stable

Switch with `IMAGE_PROVIDER=cogview|gemini|openai|velda`.

### 6.7 Key Routing Rules

1. Never let image/video generation block the Director's voice.
2. Use background tools for anything slower than a quick lookup.
3. Generate four panels in parallel when possible.
4. Keep the Z.AI path as the default for prize alignment.
5. Keep provider fallbacks ready, but choose one image provider by hour 2.
6. Keep one fully pre-generated successful story run ready before judging.

## 7. System Architecture

```text
User Browser
  |
  | microphone, camera, text fallback, upload
  v
Next.js Studio UI
  |
  | renders SpatialReal avatar, panels, transcript, canon, activity
  v
Bodhi Voice/Agent Server
  |
  | realtime voice, turn-taking, interruptions, background tools
  v
Story Agent Tools
  |
  | direct Z.AI calls first; sidecar only when needed
  v
Z.AI Models / Optional Python Sidecar / Optional Velda GPU
  |
  | story, vision, images, video, composition, provenance
  v
Generated Assets, Canon Store, Shareable Episode
```

### 7.1 WebSocket Data Flow

1. Browser streams microphone audio to the Bodhi voice server.
2. Bodhi forwards audio to Gemini Live or selected realtime transport.
3. Director Agent receives transcript and intent.
4. Director responds immediately by voice.
5. Director triggers background tools such as `generate_world`, `generate_characters`, and `generate_panels`.
6. Background tools emit `gui.update` JSON events to the browser.
7. The panel board, canon timeline, and activity feed update live.
8. User interrupts with a retcon.
9. `update_canon` runs inline and `regenerate_panels` runs in background.
10. Director keeps talking while new panels arrive.

## 8. Repository Structure

Target structure:

```text
storyborn/
  apps/
    web/
      app/
      components/
        studio/
          DirectorAvatar.tsx
          PanelCanvas.tsx
          CanonTimeline.tsx
          AgentActivity.tsx
          VoiceController.tsx
        ui/
      lib/
        ws-client.ts
        audio.ts
        types.ts
      public/
      package.json
    voice/
      src/
        server.ts
        agents/
          director.ts
          characters.ts
          prompts.ts
        tools/
          world.ts
          characters.ts
          scene.ts
          panels.ts
          voices.ts
          canon.ts
          vision.ts
          video.ts
          mint.ts
        providers/
          zhipu.ts
        lib/
          events.ts
          sidecar.ts
      package.json
    sidecar/
      src/
        main.py
        routes/
        compose/
        rag/
        models.py
      pyproject.toml
  packages/
    shared/
      src/
        world.ts
        character.ts
        scene.ts
        canon.ts
        events.ts
      package.json
  docs/
    DEMO.md
    ARCHITECTURE.md
    SUBMISSION.md
  spec.md
  package.json
  pnpm-lock.yaml
```

For the fastest MVP, `apps/sidecar` can be skipped until needed.

## 9. Agents

### 9.1 Director Agent

The Director is the only user-facing default persona.

Responsibilities:

1. Talk to the user in real time.
2. Ask cinematic clarification questions.
3. Handle interruptions gracefully.
4. Trigger background agents.
5. Keep the conversation emotionally alive while slow tasks run.
6. Decide when a canon change is required.
7. Explain results naturally without sounding like a task runner.

Director instruction style:

> You are STORYBORN's Director, a creative collaborator helping the user make a manhwa film by voice. You ask incisive story questions while background agents build the world. You are warm, decisive, cinematic, and tasteful. When the user changes direction, you adapt immediately. You delegate long-running work to background tools. You update canon whenever the user changes a story fact.

### 9.2 Background Agents

| Agent | Responsibility |
| --- | --- |
| World Agent | Genre, setting, factions, rules, power system, conflict engine |
| Character Agent | Hero, rival, mentor, villain, secrets, motivations, voice direction |
| Scene Agent | Episode premise, beats, camera direction, pacing, cliffhanger |
| Panel Agent | Image prompts, composition, captions, speech bubble text |
| Voice Agent | Narrator delivery, character voice style, emotional tags |
| Canon Agent | World facts, retcons, timeline events, relationship changes |
| Safety Agent | Content checks and copyright/style-risk checks |

### 9.3 Character Agents

For the demo, hardcode one or two character agents:

1. The failed prince / hacker monk.
2. The sister-villain.

Use character transfer only for the climactic moment. Do not build dynamic character-agent creation until the main flow works.

## 10. Tools

All tools use Zod schemas. Inline tools block the turn only when necessary. Background tools run while the Director keeps speaking.

| Tool | Mode | Purpose |
| --- | --- | --- |
| `generate_world` | background | Build world bible and setting |
| `generate_characters` | background | Create character cards and relationships |
| `generate_scene` | background | Create beats, camera direction, dialogue |
| `generate_panels` | background | Generate four manhwa panels and bubble text |
| `regenerate_panels` | background | Regenerate affected panels after a retcon |
| `generate_character_voices` | background | Create voice direction and narration script |
| `update_canon` | inline | Commit user-approved canon changes |
| `look_at_scene` | inline | Analyze current image/reference/scene state |
| `generate_video_moment` | background | Optional Vidu or GPU-generated animated beat |
| `export_episode` | background | Create shareable episode card/page |
| `mint_film_artifact` | background | Optional x402/OpenClaw provenance artifact |

### 10.1 Canon Retcon Flow

User:

> Wait, make the villain secretly his sister.

Flow:

1. Director classifies the utterance as a canon retcon.
2. Director calls `update_canon` inline.
3. Canon Agent appends relationship change.
4. Canon Agent returns affected entities and panels.
5. Director responds immediately in voice.
6. Director calls `regenerate_panels` in background.
7. Panel Agent updates prompts with sister-villain relationship.
8. New panels stream into the UI.

## 11. Data Models

### 11.1 StoryWorld

```ts
export type StoryWorld = {
  id: string;
  title: string;
  genre: string[];
  tone: string;
  logline: string;
  rules: string[];
  locations: Location[];
  factions: Faction[];
  visualStyle: string;
  canonVersion: number;
  createdAt: string;
};
```

### 11.2 Character

```ts
export type Character = {
  id: string;
  worldId: string;
  name: string;
  role: "hero" | "rival" | "mentor" | "villain" | "side";
  visualDescription: string;
  visualPromptSuffix: string;
  personality: string;
  secret?: string;
  motivation: string;
  voiceStyle: string;
  relationships: CharacterRelationship[];
};
```

### 11.3 Scene

```ts
export type Scene = {
  id: string;
  worldId: string;
  title: string;
  summary: string;
  emotionalGoal: string;
  panels: Panel[];
  dialogue: DialogueLine[];
  canonEvents: CanonEvent[];
};
```

### 11.4 Panel

```ts
export type Panel = {
  id: string;
  sceneId: string;
  order: number;
  layout: "full" | "half" | "third" | "quarter";
  prompt: string;
  imageUrl?: string;
  caption?: string;
  speechBubbles: SpeechBubble[];
  cameraAngle: "wide" | "medium" | "close" | "extreme-close" | "over-shoulder";
  mood: string;
  generatedAt?: string;
};
```

### 11.5 CanonEvent

```ts
export type CanonEvent = {
  id: string;
  worldId: string;
  eventType: "created" | "changed" | "twist" | "regenerated" | "approved";
  subject: string;
  predicate: string;
  object?: string;
  description: string;
  source: "user_voice" | "user_text" | "agent";
  previousValue?: string;
  newValue?: string;
  affectedPanelIds: string[];
  timestamp: string;
};
```

## 12. API Contracts

### 12.1 Voice WebSocket Events

Server to client:

```ts
type ServerEvent =
  | { type: "gui.update"; payload: { data: WorldCreated | CharacterCreated | PanelCreated | CanonUpdated } }
  | { type: "gui.notification"; payload: { message: string; level: "info" | "warn" | "error" } }
  | { type: "agent.transfer"; payload: { fromAgent: string; toAgent: string } }
  | { type: "tool.call"; payload: { toolName: string; execution: "inline" | "background" } }
  | { type: "tool.result"; payload: { toolName: string; durationMs: number } };
```

Client to server:

```ts
type ClientEvent =
  | { type: "ui.response"; payload: { requestId: string; selectedOptionId: string } }
  | { type: "session.config"; payload: { userId: string; resumeSessionId?: string } }
  | { type: "story.direction"; payload: { text: string } };
```

### 12.2 Optional Sidecar HTTP API

Only build these if the Node-first version is already working:

| Route | Method | Purpose |
| --- | --- | --- |
| `/characters/index` | POST | Store character descriptions for consistency lookup |
| `/characters/lookup` | POST | Retrieve likely characters for a scene |
| `/panels/compose` | POST | Compose image, captions, and speech bubbles |
| `/video/generate` | POST | Start optional video generation |
| `/video/status/:jobId` | GET | Check video status |
| `/mint/finalize` | POST | Optional OpenClaw/x402 provenance action |

## 13. UI Specification

### 13.1 Main Screen

Left column:

1. SpatialReal AI Director avatar.
2. Live voice state.
3. Push-to-talk fallback.
4. Transcript.

Center column:

1. Manhwa panel board.
2. Regenerate panel button.
3. Play narrated scene button.
4. Export story card button.

Right column:

1. World card.
2. Character cards.
3. Canon timeline.
4. Agent activity feed.
5. Visual reference upload.

### 13.2 Visual Direction

Mood:

1. Cinematic.
2. Dark glass studio.
3. Neon accent.
4. Studio control-room feeling.
5. Manhwa-inspired typography.
6. Clean enough for judges to understand instantly.

Palette:

1. Ink black.
2. Deep cyan.
3. Warm coral.
4. Bone/off-white.
5. Restraint over heavy gradients.

## 14. Open-Source Accelerators

Use these instead of building from scratch:

| Need | Use | Why |
| --- | --- | --- |
| Realtime voice and background agents | `bodhi-realtime-agent` | Native install already works |
| Z.AI via AI SDK | `zhipu-ai-provider` | Avoid custom provider code |
| Studio UI primitives | shadcn/ui | Fast accessible components |
| Manhwa panel canvas | `react-konva` and `konva` | Proven React canvas layer |
| Speech bubbles | `comicaljs` | Saves bubble geometry work |
| Optional trailer | Remotion | Programmatic video export |
| Optional provenance/payment rails | x402 reference implementation | Public-goods layer if time permits |
| Optional comic-generation reference | PixelPanel / ComicAI patterns | Borrow flow ideas, not architecture wholesale |
| Optional GPU image path | Velda AI GPU with ComfyUI/Flux/SDXL | Backup quality mode |

## 15. Environment Variables

Do not print secret values in logs or terminal output.

Root `.env` already contains:

```bash
ZAI_API_KEY=
ZAI_API_KEY_1=
ZAI_API_KEY_2=
ZAI_API_KEY_3=
ZAI_API_KEY_4=
ZAI_API_KEY_5=
SPATIALREAL_APP_ID=
SPATIALREAL_API_KEY=
```

Recommended app variables:

```bash
# apps/voice/.env
GOOGLE_API_KEY=                  # Gemini Live audio transport
SIDECAR_URL=http://localhost:8000

LLM_PROVIDER=zai                 # zai | google | openai
ZHIPU_API_KEY=${ZAI_API_KEY_1}    # Z.AI / GLM primary
ZHIPU_BASE_URL=https://open.bigmodel.cn/api/paas/v4/
OPENAI_API_KEY=                  # fallback reasoning/image provider

IMAGE_PROVIDER=cogview           # cogview | gemini | openai | velda
IMAGE_EDIT_PROVIDER=cogview      # cogview | gemini | openai | velda

VIDEO_PROVIDER=vidu              # vidu | veo | velda

# apps/web/.env.local
NEXT_PUBLIC_VOICE_WS_URL=ws://localhost:9900
NEXT_PUBLIC_APP_URL=http://localhost:3000
NEXT_PUBLIC_SPATIALREAL_APP_ID=
NEXT_PUBLIC_SPATIALREAL_AVATAR_ID=

# optional sidecar
LLM_PROVIDER=zai
IMAGE_PROVIDER=cogview
ZHIPU_API_KEY=${ZAI_API_KEY_1}
GOOGLE_API_KEY=
OPENAI_API_KEY=
CHROMA_PERSIST_DIR=./.chroma
OPENCLAW_GATEWAY_URL=ws://127.0.0.1:18789
X402_FACILITATOR_URL=
BASE_SEPOLIA_RPC=
DEPLOYER_PRIVATE_KEY=

# optional GPU
VELDA_GPU_ENDPOINT=
VELDA_GPU_API_KEY=
```

Key policy:

1. Use `ZAI_API_KEY_1` through `ZAI_API_KEY_4` as primary Z.AI keys.
2. Use `ZAI_API_KEY_5` as fallback.
3. Keep `ZAI_API_KEY` as compatibility alias for key 1.
4. The voice server and sidecar both read `LLM_PROVIDER`, `IMAGE_PROVIDER`, and `IMAGE_EDIT_PROVIDER` at boot.
5. To switch providers during the hackathon, change env vars and restart; avoid code changes.

## 16. Build Plan

### Phase 0: Derisking

1. Confirm Bodhi import with `pnpm run check:bodhi`.
2. Confirm Z.AI text call through `zhipu-ai-provider`.
3. Test `LLM_PROVIDER=zai` with Director-style and background-agent prompts.
4. Test three image stacks in a fixed 15-minute window:
   - Three manhwa prompts on CogView-4.
   - Three manhwa prompts on Gemini image if CogView is weak.
   - Three manhwa prompts on OpenAI image only if the first two fail.
5. Test one retcon edit: "change the villain to a young woman."
6. Pick `IMAGE_PROVIDER` and `IMAGE_EDIT_PROVIDER` based on results.
7. Confirm SpatialReal SDK import and basic avatar embed.
8. Prepare backup generated panels, preferably with Velda GPU or the best image provider.

### Phase 1: App Shell

1. Create Next.js app under `apps/web`.
2. Add Tailwind and shadcn/ui.
3. Build three-column studio layout.
4. Add placeholder avatar, panel board, canon timeline, and activity feed.
5. Add seeded demo story data.

### Phase 2: Voice Loop

1. Create `apps/voice`.
2. Start Bodhi `VoiceSession`.
3. Build Director Agent.
4. Connect browser audio to voice server.
5. Show transcript and voice state.

### Phase 3: Background Agents

1. Implement `generate_world`.
2. Implement `generate_characters`.
3. Implement `generate_scene`.
4. Emit `gui.update` events.
5. Render generated data in UI.

### Phase 4: Manhwa Panels

1. Implement `generate_panels`.
2. Generate four panel prompts.
3. Call CogView or fallback image route.
4. Render panel board with `react-konva`.
5. Add Comical-JS or simpler bubble overlays.

### Phase 5: Canon Retcon

1. Implement `update_canon`.
2. Update canon timeline live.
3. Regenerate affected panel prompts.
4. Show visible before/after change.
5. Add demo line: "Make the villain secretly his sister."

### Phase 6: Sponsor and Polish

1. Replace avatar placeholder with SpatialReal.
2. Add agent activity feed.
3. Add export card.
4. Add backup images and one-click reset.
5. Add optional Vidu, x402, or Velda quality-mode output only after the core demo works.

### Phase 7: Demo Prep

1. Record a 60-second backup video.
2. Rehearse the 90-second demo.
3. Prepare one architecture slide naming sponsors.
4. Prepare prize-specific submission paragraphs.

## 17. Risk Management

| Risk | Probability | Impact | Mitigation |
| --- | --- | --- | --- |
| CogView manhwa aesthetic is weak | Medium | Low if tested early | Hour-1 image stack test; switch `IMAGE_PROVIDER` to Gemini/OpenAI/Velda if needed |
| CogView retcon edits fail | High | Medium | Use CogView for generation and Gemini/OpenAI/Velda for edits, or regenerate whole panels |
| Image latency is high | Medium | High | Director keeps talking; use cached/pre-generated panels |
| SpatialReal integration takes too long | Medium | High | Keep visible avatar placeholder and wire SDK as soon as possible |
| Voice disconnects | Low | Critical | Bodhi resumption if available; text fallback for demo |
| Z.AI model route fails | Medium | High | Rotate `ZAI_API_KEY_1..5`; set `LLM_PROVIDER=google`; keep mock story path |
| Canon flow is hard | Medium | High | Hardcode prince/sister retcon for demo |
| Crypto layer fails | Medium | Low | Show provenance log and defer x402 to optional |
| Python sidecar adds overhead | Medium | Medium | Stub sidecar routes; implement only RAG/Pillow/Vidu/x402 pieces that matter |
| Velda GPU setup is slow | Medium | Low | Use it for backup assets only; do not block live demo |
| Live story becomes incoherent | Medium | High | Use the seeded prince/sister story |

## 18. Safety and Trust Rules

1. Do not generate explicit sexual content.
2. Do not generate real-person likenesses unless the user provides consent and a reference input.
3. Do not imitate living artists by name.
4. Use broad style descriptors such as Korean webtoon, cinematic manhwa, noir, romantic fantasy, or cyberpunk.
5. Do not generate hate or harassment content.
6. Do not provide unsafe self-harm or violent instruction details.
7. Store uploads only for the active session unless the user explicitly saves the world.
8. Keep provenance logs for generated assets.
9. Mark outputs as AI-generated.

## 19. Acceptance Criteria

The MVP succeeds if a judge can:

1. Speak a story idea.
2. Hear the AI Director respond naturally.
3. See background agents working.
4. See a world and characters generated.
5. See four manhwa panels generated.
6. Interrupt and change a major story fact.
7. See canon update live.
8. Hear narration or character voice.
9. Export or share the episode.

## 20. Submission Copy

### AI Native x New Species

STORYBORN is a living film: a piece of media that does not stop changing. Each session, you and the system co-author a manhwa cinematic world by speaking. Background agents build the story in parallel while the Director keeps you in continuous conversation. Canon persists, characters remember, and the film evolves.

### Voice & Vision

STORYBORN's interface is your voice and the Director's face. Built on Bodhi realtime voice and SpatialReal avatar presence, the Director speaks, listens, interrupts, and is interrupted. Speech-to-action is the whole UI: "make the villain secretly his sister" updates canon, panels, and performance.

### Z.AI Award

STORYBORN routes the primary creative pipeline through Z.AI: GLM-4.6 powers the Director, GLM-4.5-Air runs parallel background agents, GLM-4.6V grounds visual commands in the current scene, CogView-4 generates live manhwa panels, and Vidu2 Reference can animate the climactic moment. Provider fallbacks exist for demo survival, but the intended path is Z.AI-first.

### Crypto & Agents / GCC

STORYBORN treats crypto as provenance, not speculation. Every story artifact can carry an authorship and canon event log. If time permits, x402 or OpenClaw-style rails can turn the final episode into a forkable artifact with attribution.

### Voice AI Award

Voice is the primary interface. The user speaks, interrupts, retcons, and directs the story without menus. Bodhi's background-agent pattern matters because the Director keeps talking while images, panels, voice direction, and canon updates run in parallel.

## 21. Instructions for Claude Code

```text
You are working in:
C:\Users\ayush\Desktop\Hackathons\April 26\storyborn

Use this file, spec.md, as the single source of truth.

Product vision:
STORYBORN is a voice-first cinematic world engine. A user speaks a story idea, a SpatialReal AI Director talks back, Bodhi runs background story agents in parallel, and Z.AI generates the world, characters, manhwa panels, voices, and canon memory. The story evolves live when the user interrupts or changes direction.

Implementation rules:
- Use pnpm.
- Use Node >=22.
- Use Next.js 15 App Router as the target, React 19, Tailwind 4, shadcn/ui.
- Use @spatialwalk/avatarkit for SpatialReal.
- Use bodhi-realtime-agent@0.2.0 for voice and background tools.
- Use zhipu-ai-provider for Z.AI model calls.
- Use ZAI_API_KEY_1..4 as primary keys and ZAI_API_KEY_5 as fallback.
- Use LLM_PROVIDER, IMAGE_PROVIDER, IMAGE_EDIT_PROVIDER, and VIDEO_PROVIDER env switches.
- Do not print secret values.
- Use react-konva for panel layout.
- Use comicaljs or simple overlays for speech bubbles.
- Build the Python sidecar for ChromaDB RAG, Pillow composition, Vidu jobs, and OpenClaw/x402 only after the core voice/panel/retcon path works.
- Treat Velda AI GPU as fallback/quality mode, not critical live path.

Build the core demo first:
1. Studio UI.
2. Director voice loop.
3. Background world/character/panel agents.
4. Four-panel render.
5. Canon retcon flow.
6. Export/share card.
```
