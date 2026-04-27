# Real Backend Requirements

The web studio is live-only. It does not seed a story, render mock panels, or fabricate transcript/canon data when the backend is unavailable. Empty UI states intentionally wait for real server events.

## Runtime Contract

Set these public variables for the browser client:

```env
NEXT_PUBLIC_VOICE_WS_URL=ws://localhost:9900
NEXT_PUBLIC_SPATIALREAL_EMBED_URL=
NEXT_PUBLIC_SPATIALREAL_APP_ID=
NEXT_PUBLIC_SPATIALREAL_AVATAR_ID=
```

The WebSocket server must send payloads that satisfy `packages/shared/src/events.ts`. The minimum useful session flow is:

1. `session.ready`
2. `voice.state`
3. `transcript.delta`
4. `world.updated`
5. `characters.updated`
6. `scene.updated` or one or more `panel.updated`
7. `agent.activity`
8. `canon.updated` after a retcon
9. `export.ready` after a server-side export request

The browser sends only real user actions:

1. `session.start` when a user starts audio.
2. `voice.audio.chunk` with browser microphone bytes.
3. `voice.audio.end` when capture stops.
4. `story.direction` for typed directions.
5. `panel.regenerate` for an existing panel id.
6. `asset.uploaded` with the user's selected image data URL.
7. `export.request` for server-side card, JSON, or trailer export.

## Open-Source Generation Adapters

Preferred real image/anime generation targets for the backend adapter layer:

| Adapter key | Project | Use |
| --- | --- | --- |
| `comfyui` | https://github.com/comfyanonymous/ComfyUI | Graph-based local/remote generation service for anime panel workflows. |
| `diffusers` | https://github.com/huggingface/diffusers | Python pipeline layer for custom Stable Diffusion and ControlNet jobs. |
| `diffsynth-studio` | https://github.com/modelscope/DiffSynth-Studio | Research-oriented image/video generation workflows, useful for anime motion tests. |
| `automatic1111` | https://github.com/AUTOMATIC1111/stable-diffusion-webui | Existing Stable Diffusion deployment compatibility. |
| `sd-webui-controlnet` | https://github.com/Mikubill/sd-webui-controlnet | Pose/composition control when using A1111-compatible infrastructure. |
| `fooocus` | https://github.com/lllyasviel/Fooocus | Simpler SDXL image generation backend where low-ops setup matters. |

Backend panel events should include `provider` and `modelId` when available. The web UI displays those fields but never guesses them.

## No Dummy Data Rule

Do not add local fake story fixtures, deterministic demo scripts, generated placeholder panels, or fallback transcript content to the web runtime. Test fixtures are allowed in unit tests only and must not be imported by app code.
