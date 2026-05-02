'use client';

import {
  Activity,
  ArrowRight,
  BadgeCheck,
  BookOpen,
  Clapperboard,
  Film,
  GitBranch,
  ImagePlus,
  Link2,
  Loader2,
  Mic2,
  Paperclip,
  Pause,
  Play,
  Radio,
  RefreshCw,
  Save,
  Send,
  Sparkles,
  Upload,
  Users,
  Volume2,
  Wifi,
  WifiOff,
  Zap
} from 'lucide-react';
import type {
  AgentActivityEvent,
  AgentName,
  CanonEvent,
  ClientEvent,
  StoryCharacter,
  StoryPanel,
  StoryScene,
  StoryWorld,
  VideoJob,
  VoiceState
} from '@storyborn/shared';
import { useCallback, useEffect, useMemo, useReducer, useRef, useState, type RefObject } from 'react';
import { buildEpisodeExport, downloadJson } from '@/lib/export';
import { initialStudioState, studioReducer, type StudioState, type UploadAsset } from '@/lib/studio-state';
import { createStorybornClient, type StorybornClient } from '@/lib/ws-client';
import { SpatialRealAvatar, type SpatialRealAvatarHandle } from '@/components/spatialreal/SpatialRealAvatar';

const VOICE_WS_URL = process.env.NEXT_PUBLIC_VOICE_WS_URL || 'ws://127.0.0.1:9900';
const DEMO_CACHE_KEY = 'storyborn.stage-cache.v1';

const STORY_IDEA =
  'Create a dark manhwa about a failed prince who becomes a hacker monk in future Seoul.';
const STORY_TONE = 'Revenge, but lonely.';
const RETCON = 'No, make the rival secretly his sister.';
const VISION_DIRECTION = "Make the sister's design feel like this image.";

type DemoStepId =
  | 'hook'
  | 'idea'
  | 'agents'
  | 'output'
  | 'retcon'
  | 'vision'
  | 'canon'
  | 'artifact';

type DemoStep = {
  id: DemoStepId;
  label: string;
  seconds: number;
  youSay: string;
  avatarLine: string;
  reveal: 'empty' | 'prompt' | 'agents' | 'world' | 'retcon' | 'vision' | 'canon' | 'artifact';
};

type DemoCache = {
  source: string;
  available: boolean;
  sessionId?: string;
  updatedAt?: string;
  world?: StoryWorld | null;
  characters?: StoryCharacter[];
  scene?: StoryScene | null;
  panels?: StoryPanel[];
  canon?: CanonEvent[];
  videos?: VideoJob[];
};

const DEMO_STEPS: DemoStep[] = [
  {
    id: 'hook',
    label: 'Opening hook',
    seconds: 10,
    reveal: 'empty',
    youSay:
      'Today, stories do not come from a prompt box. They come from conversation. STORYBORN lets anyone speak a cinematic world into existence, then change it live.',
    avatarLine: 'Waiting for the first story direction.'
  },
  {
    id: 'idea',
    label: 'Judge gives the story idea',
    seconds: 20,
    reveal: 'prompt',
    youSay: `${STORY_IDEA} ${STORY_TONE}`,
    avatarLine:
      'Beautiful. I hear cyberpunk tragedy, fallen royalty, and spiritual revenge. Should this story be about redemption, revenge, or forbidden love?'
  },
  {
    id: 'agents',
    label: 'Background agents start',
    seconds: 30,
    reveal: 'agents',
    youSay: 'Revenge, but lonely.',
    avatarLine:
      "I'm building the first scene now. While the panels generate, I'm making the prince's power feel spiritual instead of technological."
  },
  {
    id: 'output',
    label: 'First output appears',
    seconds: 45,
    reveal: 'world',
    youSay: 'The first wow moment: world, cast, panels, narration, and character voices appear.',
    avatarLine:
      'Neo Seoul is coming online: abandoned data centers, temple servers, and a prince whose revenge has become a prayer.'
  },
  {
    id: 'retcon',
    label: 'User interrupts and changes canon',
    seconds: 35,
    reveal: 'retcon',
    youSay: RETCON,
    avatarLine:
      'That changes the emotional center. This is no longer just revenge. It is family betrayal. I am updating canon and rewriting the final two panels.'
  },
  {
    id: 'vision',
    label: 'Vision moment',
    seconds: 25,
    reveal: 'vision',
    youSay: VISION_DIRECTION,
    avatarLine:
      "I'll preserve the emotional role, but shift her visual identity toward this reference."
  },
  {
    id: 'canon',
    label: 'Save to canon',
    seconds: 20,
    reveal: 'canon',
    youSay:
      'This is where the crypto and agent layer matters. The story world remembers who created what, what became canon, and how the world changed over time.',
    avatarLine:
      'Canon saved with world bible, characters, panel prompts, generated assets, creator attribution, and version history.'
  },
  {
    id: 'artifact',
    label: 'Final shareable artifact',
    seconds: 25,
    reveal: 'artifact',
    youSay:
      'STORYBORN is not a comic generator. It is a real time cinematic world engine. The user becomes the director, the AI becomes the cast and crew, and the story becomes alive.',
    avatarLine:
      'Episode Zero is complete. The prince has a sister, the kingdom has a secret, and your world now has canon.'
  }
];

const STAGE_WORLD: StoryWorld = {
  id: 'stage_world_neo_seoul',
  title: 'Neo Seoul, 2149',
  genre: ['dark manhwa', 'cyberpunk tragedy'],
  tone: 'revenge, but lonely',
  logline: 'A failed prince becomes a hacker monk inside future Seoul, where temple servers hide the last royal bloodline.',
  rules: [
    'Temples are built inside abandoned data centers.',
    'Royal bloodlines unlock forbidden machine prayers.',
    'Canon changes must preserve emotional continuity.'
  ],
  factions: [
    {
      id: 'stage_fac_monastery',
      name: 'Neo Seoul Monastery District',
      description: 'Abandoned data centers converted into rain-lit temples.'
    },
    {
      id: 'stage_fac_regency',
      name: 'The Glass Regency',
      description: 'A silent corporate court that erased the old royal family.'
    }
  ],
  locations: [
    {
      id: 'stage_loc_rooftop',
      name: 'Rainy rooftop',
      description: 'A blue neon roof above the monastery district.'
    },
    {
      id: 'stage_loc_servers',
      name: 'Temple servers',
      description: 'Glowing server racks arranged like prayer wheels.'
    }
  ],
  visualStyle: 'high contrast manhwa, blue neon, silver rain, cinematic paneling',
  canonVersion: 2,
  createdAt: '2026-04-27T00:00:00.000Z'
};

const STAGE_CHARACTERS: StoryCharacter[] = [
  {
    id: 'stage_char_kael',
    worldId: STAGE_WORLD.id,
    name: 'Ex Prince Kael',
    role: 'hero',
    visualDescription:
      'Failed prince in black monk robes, wet silver-black hair, neural prayer beads, calm wounded eyes.',
    motivation: 'Revenge against the kingdom that erased him, complicated by loneliness.',
    voiceStyle: 'Low, calm, cinematic, restrained grief.',
    relationships: [{ targetCharacterId: 'stage_char_glass_regent', label: 'secret sister', canonVersion: 2 }]
  },
  {
    id: 'stage_char_glass_regent',
    worldId: STAGE_WORLD.id,
    name: 'The Glass Regent',
    role: 'rival',
    visualDescription:
      'Elegant enemy with silver hair, cold expression, ceremonial mask, blue neon lighting.',
    motivation: 'Protect the secret that she and Kael share the same bloodline.',
    voiceStyle: 'Elegant, controlled, almost intimate.',
    relationships: [{ targetCharacterId: 'stage_char_kael', label: 'secret brother', canonVersion: 2 }]
  }
];

const STAGE_PANELS: StoryPanel[] = [
  {
    id: 'stage_panel_rooftop',
    sceneId: 'stage_scene_episode_zero',
    order: 1,
    layout: 'half',
    status: 'ready',
    prompt: 'Rainy rooftop above future Seoul, a failed prince in monk robes watches neon prayers move through the city.',
    caption: 'Rainy rooftop',
    speechBubbles: [],
    cameraAngle: 'wide',
    mood: 'lonely revenge'
  },
  {
    id: 'stage_panel_servers',
    sceneId: 'stage_scene_episode_zero',
    order: 2,
    layout: 'half',
    status: 'ready',
    prompt: 'Glowing temple servers, prayer beads wired into blue data streams, cyberpunk manhwa lighting.',
    caption: 'Glowing temple servers',
    speechBubbles: [],
    cameraAngle: 'medium',
    mood: 'spiritual technology'
  },
  {
    id: 'stage_panel_hero',
    sceneId: 'stage_scene_episode_zero',
    order: 3,
    layout: 'half',
    status: 'ready',
    prompt: 'Hero close up, Ex Prince Kael realizes revenge may be aimed at his own blood.',
    caption: 'Hero close up',
    speechBubbles: [{ id: 'stage_bubble_kael', text: 'revenge made me empty.', x: 0.48, y: 0.18 }],
    cameraAngle: 'close',
    mood: 'betrayal'
  },
  {
    id: 'stage_panel_rival',
    sceneId: 'stage_scene_episode_zero',
    order: 4,
    layout: 'half',
    status: 'ready',
    prompt: 'Rival reveal, The Glass Regent removes a ceremonial mask under blue neon, secretly his sister.',
    caption: 'Rival reveal',
    speechBubbles: [{ id: 'stage_bubble_regent', text: 'you were never alone.', x: 0.5, y: 0.2 }],
    cameraAngle: 'close',
    mood: 'family betrayal'
  }
];

const STAGE_SCENE: StoryScene = {
  id: 'stage_scene_episode_zero',
  worldId: STAGE_WORLD.id,
  title: 'Episode Zero - Hacker Monk',
  summary: 'A failed prince enters the monastery district and discovers his rival is secretly his sister.',
  emotionalGoal: 'revenge turns into family betrayal',
  beats: ['rainy rooftop', 'glowing temple servers', 'hero close up', 'rival reveal'],
  cameraDirection: 'wide rooftop to close rival reveal',
  dialogue: [
    {
      id: 'stage_dialogue_kael',
      characterId: 'stage_char_kael',
      speaker: 'Ex Prince Kael',
      text: 'Revenge made me empty.',
      direction: 'spoken quietly over rain'
    },
    {
      id: 'stage_dialogue_regent',
      characterId: 'stage_char_glass_regent',
      speaker: 'The Glass Regent',
      text: 'You were never alone.',
      direction: 'masked, almost tender'
    }
  ],
  panels: STAGE_PANELS,
  updatedAt: '2026-04-27T00:00:00.000Z'
};

const STAGE_CANON: CanonEvent[] = [
  {
    id: 'stage_canon_world',
    worldId: STAGE_WORLD.id,
    version: 1,
    eventType: 'world_created',
    subject: 'Neo Seoul',
    predicate: 'created',
    object: 'hacker monk revenge tragedy',
    description: 'Neo Seoul, 2149: temples built inside abandoned data centers.',
    source: 'agent',
    affectedPanelIds: [],
    affectedCharacterIds: [],
    timestamp: '2026-04-27T00:00:00.000Z'
  },
  {
    id: 'stage_canon_sister',
    worldId: STAGE_WORLD.id,
    version: 2,
    eventType: 'twist_added',
    subject: 'The Glass Regent',
    predicate: 'secret_sibling_of',
    object: 'Ex Prince Kael',
    description: 'Rival is secretly the hero sister.',
    source: 'user_text',
    newValue: 'The rival is secretly his sister.',
    affectedPanelIds: ['stage_panel_hero', 'stage_panel_rival'],
    affectedCharacterIds: ['stage_char_kael', 'stage_char_glass_regent'],
    timestamp: '2026-04-27T00:00:20.000Z'
  }
];

const SCRIPT_ACTIVITY: AgentActivityEvent[] = [
  row('Director', 'story direction locked'),
  row('World', 'building Neo Seoul monastery district'),
  row('Character', 'creating hero and rival'),
  row('Scene', 'writing opening scene'),
  row('Panel', 'generating 4 manhwa panels'),
  row('Voice', 'assigning narrator and character voices'),
  row('Canon', 'saving world rules and relationships')
];

const PANEL_PHASES = ['sketching scene', 'inking character', 'adding dialogue', 'voice syncing'];

export function DemoStage() {
  const [state, dispatch] = useReducer(studioReducer, {
    ...initialStudioState,
    connection: VOICE_WS_URL ? 'disconnected' : 'unconfigured'
  });
  const clientRef = useRef<StorybornClient | null>(null);
  const directorAvatarRef = useRef<SpatialRealAvatarHandle | null>(null);
  const sentActions = useRef<Set<string>>(new Set());
  const [cache, setCache] = useState<DemoCache | null>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [uploadedReference, setUploadedReference] = useState<UploadAsset | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [directionText, setDirectionText] = useState('');
  const [sessionSeconds, setSessionSeconds] = useState(51);
  const step = DEMO_STEPS[stepIndex];
  const display = useMemo(() => buildDisplayState(state, cache, step), [state, cache, step]);
  const connected = state.connection === 'connected';

  const send = useCallback((event: ClientEvent) => clientRef.current?.send(event) ?? false, []);

  useEffect(() => {
    setHydrated(true);
    const timer = window.setInterval(() => setSessionSeconds((current) => current + 1), 1000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!VOICE_WS_URL) {
      dispatch({ type: 'connection', state: 'unconfigured', detail: 'Set NEXT_PUBLIC_VOICE_WS_URL.' });
      return;
    }

    const client = createStorybornClient({
      url: VOICE_WS_URL,
      onEvent: (event) => dispatch({ type: 'server-event', event }),
      onStatus: (connection, detail) => dispatch({ type: 'connection', state: connection, detail }),
      onError: (message) => dispatch({ type: 'local-error', message })
    });

    clientRef.current = client;
    client.connect();
    return () => {
      client.disconnect();
      clientRef.current = null;
    };
  }, []);

  useEffect(() => {
    const stored = readLocalCache();
    if (stored) setCache(stored);

    void fetch('/api/demo-cache')
      .then((response) => response.json() as Promise<DemoCache>)
      .then((payload) => {
        if (payload.available) {
          setCache(payload);
          writeLocalCache(payload);
        }
      })
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (!state.world && state.panels.length === 0 && state.characters.length === 0) return;
    const liveCache: DemoCache = {
      source: 'live-session',
      available: true,
      sessionId: state.sessionId,
      updatedAt: new Date().toISOString(),
      world: state.world,
      characters: state.characters,
      scene: state.scene,
      panels: state.panels,
      canon: state.canon,
      videos: state.videos
    };
    writeLocalCache(liveCache);
    setCache(liveCache);
  }, [state.world, state.characters, state.scene, state.panels, state.canon, state.videos, state.sessionId]);

  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      setStepIndex((current) => {
        const next = Math.min(current + 1, DEMO_STEPS.length - 1);
        if (next !== current) speakDemoStep(DEMO_STEPS[next]);
        return next;
      });
    }, step.seconds * 1000);
    return () => window.clearTimeout(timer);
  }, [playing, step.seconds, stepIndex]);

  useEffect(() => {
    if (!connected) return;
    if (sentActions.current.has(step.id)) return;

    sentActions.current.add(step.id);
    if (step.id === 'idea') {
      send({ type: 'story.direction', payload: { text: STORY_IDEA } });
      window.setTimeout(() => send({ type: 'story.direction', payload: { text: STORY_TONE } }), 6000);
    }
    if (step.id === 'retcon') {
      send({ type: 'story.direction', payload: { text: RETCON } });
    }
    if (step.id === 'vision') {
      send({ type: 'story.direction', payload: { text: VISION_DIRECTION } });
    }
    if (step.id === 'canon') {
      requestSaveToCanon();
    }
  }, [connected, step.id, send]);

  function nextBeat() {
    setStepIndex((current) => {
      const next = Math.min(current + 1, DEMO_STEPS.length - 1);
      speakDemoStep(DEMO_STEPS[next]);
      return next;
    });
  }

  function goToBeat(index: number) {
    setStepIndex(index);
    speakDemoStep(DEMO_STEPS[index]);
  }

  function toggleRun() {
    const nextPlaying = !playing;
    setPlaying(nextPlaying);
    if (nextPlaying) speakDemoStep(step);
  }

  function speakDemoStep(nextStep: DemoStep) {
    void directorAvatarRef.current?.speak(nextStep.avatarLine, { interrupt: nextStep.id === 'retcon' });
  }

  function resetDemo() {
    sentActions.current.clear();
    setPlaying(false);
    setSaveState('idle');
    setStepIndex(0);
  }

  function requestSaveToCanon() {
    setSaveState('saving');
    const sent = send({ type: 'export.request', payload: { format: 'json' } });
    window.setTimeout(() => setSaveState('saved'), sent ? 650 : 160);
    const exportState = toExportState(display, state);
    writeLocalCache({
      source: sent ? 'live-session' : display.source,
      available: true,
      sessionId: state.sessionId ?? cache?.sessionId,
      updatedAt: new Date().toISOString(),
      world: exportState.world,
      characters: exportState.characters,
      scene: exportState.scene,
      panels: exportState.panels,
      canon: exportState.canon,
      videos: exportState.videos
    });
  }

  function requestTrailer() {
    send({ type: 'export.request', payload: { format: 'trailer' } });
  }

  function submitDirection(event?: React.FormEvent<HTMLFormElement>) {
    event?.preventDefault();
    const text = directionText.trim();
    if (!text) return;
    send({ type: 'story.direction', payload: { text } });
    void directorAvatarRef.current?.speak(`I am folding that into canon: ${text}`, { interrupt: true });
    setDirectionText('');
  }

  async function attachReference(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const dataUrl = await fileToDataUrl(file);
    const upload: UploadAsset = {
      assetId: crypto.randomUUID(),
      name: file.name,
      mimeType: file.type,
      dataUrl,
      attachedAt: new Date().toISOString()
    };
    setUploadedReference(upload);
    send({
      type: 'asset.uploaded',
      payload: {
        assetId: upload.assetId,
        url: upload.dataUrl,
        mimeType: upload.mimeType
      }
    });
  }

  return (
    <main className={`demo-stage cinematic atelier step-${step.id}`} data-hydrated={hydrated ? 'true' : 'false'}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Fraunces:opsz,wght,SOFT@9..144,300..700,30&family=Geist:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&family=Noto+Serif+KR:wght@400;500&display=swap');`}</style>
      <div className="atelier-grain" aria-hidden />
      <div className="atelier-vignette" aria-hidden />

      <header className="atelier-topbar">
        <div className="atelier-brand">
          <span className="atelier-brand-mark" aria-hidden>
            <Sparkles size={18} />
          </span>
          <div>
            <p>Storyborn</p>
            <h1>Speak a world into existence. Change it live.</h1>
          </div>
          <span className="atelier-kr" aria-hidden>場</span>
          <em>the hacker monk of Seoul</em>
        </div>

        <StatusBadges connected={connected} saved={saveState === 'saved'} />

        <div className="atelier-actions">
          <StatusPill connected={connected} label={state.sessionId ?? display.sourceLabel} />
          <button type="button" onClick={toggleRun} disabled={!hydrated}>
            {playing ? <Pause size={16} /> : <Play size={16} />}
            {playing ? 'Pause' : 'Run'}
          </button>
          <button type="button" onClick={nextBeat} disabled={!hydrated}>
            <ArrowRight size={16} />
            Next beat
          </button>
          <button type="button" className="demo-save-button" onClick={requestSaveToCanon} disabled={!hydrated}>
            <Save size={16} />
            {saveState === 'saved' ? 'Canon saved' : 'Save to Canon'}
          </button>
        </div>
      </header>

      <section className="atelier-script-strip" aria-label="Demo script">
        <div>
          <p>{step.label}</p>
          <strong>{step.youSay}</strong>
        </div>
        <div className="demo-progress">
          {DEMO_STEPS.map((item, index) => (
            <button
              type="button"
              key={item.id}
              className={index === stepIndex ? 'active' : index < stepIndex ? 'complete' : ''}
              onClick={() => goToBeat(index)}
              disabled={!hydrated}
              aria-label={`Go to ${item.label}`}
            >
              {index + 1}
            </button>
          ))}
        </div>
      </section>

      <section className="atelier-layout" aria-label="Storyborn demo workspace">
        <BeatTimeline stepIndex={stepIndex} onBeat={goToBeat} disabled={!hydrated} />

        <aside className="atelier-director-column">
          <DirectorAvatar voiceState={state.voiceState} line={step.avatarLine} step={step} avatarRef={directorAvatarRef} />
          <TranscriptPanel transcript={state.transcript} step={step} />
        </aside>

        <AtelierSceneColumn
          display={display}
          reveal={step.reveal}
          stepIndex={stepIndex}
          sourceLabel={display.sourceLabel}
          onTrailer={requestTrailer}
        />

        <AtelierRightRail
          display={display}
          reveal={step.reveal}
          saveState={saveState}
          uploadedReference={uploadedReference}
          onUpload={attachReference}
        />

        <section className="atelier-pipeline demo-activity-panel" aria-label="BodhiAgent activity feed">
          <div className="atelier-section-heading">
            <div>
              <p>BodhiAgent production pipeline</p>
              <h2>Cast and crew working live</h2>
            </div>
            <Activity size={18} />
          </div>
          <ActivityGrid activity={display.activity} reveal={step.reveal} />
        </section>
      </section>

      <AtelierCommandBar
        line={step.avatarLine}
        time={sessionSeconds}
        text={directionText}
        setText={setDirectionText}
        onSubmit={submitDirection}
        onAttach={() => document.getElementById('atelier-reference-upload')?.click()}
        onReset={resetDemo}
        onExport={() => downloadJson('storyborn-stage-demo.json', buildEpisodeExport(toExportState(display, state)))}
      />
    </main>
  );
}

function BeatTimeline({
  stepIndex,
  onBeat,
  disabled
}: {
  stepIndex: number;
  onBeat: (index: number) => void;
  disabled: boolean;
}) {
  return (
    <nav className="atelier-timeline" aria-label="Demo beats">
      <span className="atelier-kr" aria-hidden>序</span>
      {DEMO_STEPS.map((step, index) => (
        <div key={step.id} className="atelier-timeline-item">
          <button
            type="button"
            className={`${index === stepIndex ? 'active' : ''} ${index < stepIndex ? 'complete' : ''} ${step.id === 'retcon' ? 'regen' : ''}`}
            onClick={() => onBeat(index)}
            disabled={disabled}
            aria-label={`Go to ${step.label}`}
          >
            <span>{String(index + 1).padStart(2, '0')}</span>
            <i />
            <small>{step.seconds}s</small>
          </button>
        </div>
      ))}
    </nav>
  );
}

function AtelierSceneColumn({
  display,
  reveal,
  stepIndex,
  sourceLabel,
  onTrailer
}: {
  display: ReturnType<typeof buildDisplayState>;
  reveal: DemoStep['reveal'];
  stepIndex: number;
  sourceLabel: string;
  onTrailer: () => void;
}) {
  const visible = !['empty', 'prompt', 'agents'].includes(reveal);
  const generating = reveal === 'agents';
  const retconning = ['retcon', 'vision', 'canon', 'artifact'].includes(reveal);
  const panels = fillPanels(display.panels);
  const hero = display.characters[0] ?? STAGE_CHARACTERS[0];
  const rival = display.characters[1] ?? STAGE_CHARACTERS[1];
  const beats = [
    {
      n: '01',
      ts: '00:12',
      heading: 'EXT. SEOUL ROOFTOP - 4 A.M.',
      action: `${hero.name} stands at the edge, hood drawn. Below him the city burns electric. He has not been home in seven years.`,
      char: hero.name.toUpperCase(),
      sub: '(internal)',
      dialogue: display.scene?.dialogue?.[0]?.text ?? 'Revenge made me empty.',
      panel: panels[0],
      canon: ['character - hacker monk prince', 'location - rainy rooftop']
    },
    {
      n: '02',
      ts: '00:31',
      heading: 'INT. TEMPLE SERVER SHRINE - DAWN',
      action: 'Prayer wheels turn like cooling fans. Blue data streams climb the walls as the monastery district wakes.',
      char: 'NARRATOR',
      sub: '',
      dialogue: 'The code is a prayer, and the prayer remembers blood.',
      panel: panels[1],
      canon: ['world - Neo Seoul 2149', 'faction - monastery district']
    },
    {
      n: '03',
      ts: '00:51',
      heading: 'EXT. NEON ALLEY - RAIN - NIGHT',
      action: 'Across the alley, the rival removes a ceremonial mask. The old revenge suddenly has a face.',
      retconText: retconning ? 'His sister.' : undefined,
      char: hero.name.toUpperCase(),
      sub: '(quiet)',
      dialogue: display.scene?.dialogue?.[0]?.text ?? 'Revenge made me empty.',
      panel: panels[2],
      canon: ['panel - emotional turn', 'voice - restrained grief']
    },
    {
      n: '04',
      ts: '01:06',
      heading: 'CLOSE ON THE GLASS REGENT',
      action: retconning
        ? `${rival.name} is no longer only a villain. The canon now binds her to the prince as blood, betrayal, and memory.`
        : `${rival.name} waits in blue neon, elegant and unreadable.`,
      char: rival.name.toUpperCase(),
      sub: '(whisper)',
      dialogue: display.scene?.dialogue?.[1]?.text ?? 'You were never alone.',
      panel: panels[3],
      canon: ['relationship - secret sibling', 'canon - version updated']
    }
  ];

  return (
    <section className="atelier-canvas-col">
      <div className="atelier-scene-opening">
        <div>
          <span className="atelier-kr" aria-hidden>第二場</span>
          <span>SCENE 02 - {stepIndex + 1} / {DEMO_STEPS.length} BEATS - {sourceLabel}</span>
        </div>
        <h2>The confession.</h2>
        <p>
          Three beats in. The prince has come home. Someone is waiting for him in the rain, but who exactly just changed.
        </p>
      </div>

      {!visible && !generating ? (
        <div className="atelier-empty-board demo-empty-board">
          <Sparkles size={34} />
          <p>The screen starts empty except the AI Director avatar.</p>
        </div>
      ) : (
        <div className={`atelier-beat-stack ${generating ? 'generating' : ''}`}>
          {beats.map((beat, index) => (
            <article key={beat.n} className={`atelier-beat beat-${index + 1} ${retconning && index >= 2 ? 'revised' : ''}`}>
              <div className="atelier-beat-heading">
                <div>
                  <span>{beat.heading}</span>
                  {retconning && index >= 2 ? <em>REVISED</em> : null}
                </div>
                <small>BEAT {beat.n} - {beat.ts}</small>
              </div>

              <AtelierPanelVisual
                panel={beat.panel}
                index={index}
                visible={visible}
                generating={generating}
                retconning={retconning && index >= 2}
              />

              <div className="atelier-script-block">
                <div>
                  <p>
                    {beat.action}{' '}
                    {beat.retconText ? <span className="atelier-retcon-mark">{beat.retconText}</span> : null}
                    {generating || (retconning && index >= 2) ? <i className="atelier-cursor-tick" /> : null}
                  </p>
                  <blockquote>
                    <span>{beat.char}</span>
                    {beat.sub ? <small>{beat.sub}</small> : null}
                    <strong>&quot;{beat.dialogue}&quot;</strong>
                  </blockquote>
                </div>
                <aside>
                  <span>ESTABLISHES</span>
                  {beat.canon.map((item) => (
                    <em key={item}>+ {item}</em>
                  ))}
                </aside>
              </div>
            </article>
          ))}
        </div>
      )}

      {retconning ? <AtelierRetconBlock /> : null}

      <VoiceMoment scene={display.scene} reveal={reveal} onTrailer={onTrailer} videos={display.videos} />
    </section>
  );
}

function AtelierPanelVisual({
  panel,
  index,
  visible,
  generating,
  retconning
}: {
  panel: StoryPanel;
  index: number;
  visible: boolean;
  generating: boolean;
  retconning: boolean;
}) {
  return (
    <div className={`atelier-panel-frame demo-manhwa-panel art-${index + 1} ${generating ? 'generating' : ''} ${retconning ? 'regen retcon-target' : ''}`}>
      {visible && panel.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={panel.imageUrl} alt={panel.caption ?? `Storyborn panel ${panel.order}`} />
      ) : (
        <div className="atelier-panel-illustration">
          <span />
          <i />
          <b />
        </div>
      )}
      <div className="atelier-panel-label">
        <strong>{panel.caption ?? panel.prompt ?? `Panel ${panel.order}`}</strong>
        <small>{generating ? PANEL_PHASES[index] : retconning ? 'regenerating' : panel.status}</small>
      </div>
      {panel.speechBubbles.map((bubble) => (
        <em key={bubble.id} style={{ left: `${bubble.x * 100}%`, top: `${bubble.y * 100}%` }}>
          {bubble.text}
        </em>
      ))}
    </div>
  );
}

function AtelierRetconBlock() {
  return (
    <section className="atelier-retcon-block">
      <div>
        <Sparkles size={14} />
        <span>CANON RETCON - 0:51</span>
        <em>by you, just now</em>
      </div>
      <p>
        <s>The Glass Regent - unknown villain</s>
        <b>→</b>
        <strong>sister of the prince</strong>
      </p>
      <ol>
        {['PANEL 03', 'PANEL 04', 'CAST - GLASS REGENT', 'RELATIONSHIP GRAPH'].map((item) => (
          <li key={item}>
            <RefreshCw size={10} />
            {item}
          </li>
        ))}
      </ol>
    </section>
  );
}

function AtelierRightRail({
  display,
  reveal,
  saveState,
  uploadedReference,
  onUpload
}: {
  display: ReturnType<typeof buildDisplayState>;
  reveal: DemoStep['reveal'];
  saveState: 'idle' | 'saving' | 'saved';
  uploadedReference: UploadAsset | null;
  onUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  const visible = !['empty', 'prompt', 'agents'].includes(reveal);
  const cast = visible ? fillCharacters(display.characters).slice(0, 4) : STAGE_CHARACTERS;
  const canon = ['retcon', 'vision', 'canon', 'artifact'].includes(reveal) ? fillCanon(display.canon).slice(-4).reverse() : [];
  return (
    <aside className="atelier-right-rail" aria-label="Canon Spine">
      <section className="atelier-rail-section atelier-cast-section">
        <div className="atelier-section-heading">
          <div>
            <p>人 - CAST</p>
            <h2>Main cast</h2>
          </div>
          <Users size={17} />
        </div>
        {cast.map((character, index) => (
          <article key={character.id} className="atelier-cast-row">
            <span>{String(index + 1).padStart(2, '0')}</span>
            <div>
              <strong>{character.name}</strong>
              <em>{character.role}{character.relationships?.length ? ' - secret sibling' : ''}</em>
            </div>
            <ArrowRight size={12} />
          </article>
        ))}
      </section>

      <section className="atelier-rail-section atelier-canon-timeline demo-canon-card">
        <div className="atelier-section-heading">
          <div>
            <p>典 - CANON v{Math.max(2, display.world?.canonVersion ?? 2)}</p>
            <h2>{saveState === 'saved' ? 'Saved provenance' : 'Family betrayal'}</h2>
          </div>
          {saveState === 'saved' ? <BadgeCheck size={17} /> : <Link2 size={17} />}
        </div>
        {canon.length ? (
          canon.map((event) => (
            <article key={event.id} className="atelier-canon-row">
              <span>v{event.version}</span>
              <div>
                <strong>{event.description}</strong>
                <em>{event.source}</em>
              </div>
            </article>
          ))
        ) : (
          <p className="demo-muted">The timeline updates when the rival becomes his sister.</p>
        )}
      </section>

      <section className="atelier-rail-section">
        <div className="atelier-section-heading">
          <div>
            <p>組 - CREW LIVE</p>
            <h2>Bodhi agents</h2>
          </div>
          <Activity size={17} />
        </div>
        {(display.activity.length ? display.activity : SCRIPT_ACTIVITY).slice(0, 7).map((agent) => (
          <article key={agent.id} className={`atelier-agent-row ${agent.state}`}>
            <i />
            <div>
              <strong>{agent.agent}</strong>
              <span>{agent.message}</span>
            </div>
          </article>
        ))}
      </section>

      <section className="atelier-rail-section atelier-canon-spine">
        <div className="atelier-section-heading">
          <div>
            <p>Canon Spine</p>
            <h2>Living memory</h2>
          </div>
          <Zap size={17} />
        </div>
        <ol>
          <li>
            <span>World</span>
            <strong>{visible ? display.world?.title ?? STAGE_WORLD.title : 'Awaiting birth'}</strong>
          </li>
          <li>
            <span>Canon Twist</span>
            <strong>Rival is secretly his sister</strong>
          </li>
          <li>
            <span>Mood</span>
            <strong>Lonely revenge</strong>
          </li>
          <li>
            <span>Next Beat</span>
            <strong>The rooftop confrontation</strong>
          </li>
          <li>
            <span>Provenance</span>
            <strong>{saveState === 'saved' ? 'Canon saved' : 'Ready to save'}</strong>
          </li>
        </ol>
      </section>

      <VisionPanel reveal={reveal} upload={uploadedReference} onUpload={onUpload} />
    </aside>
  );
}

function AtelierCommandBar({
  line,
  time,
  text,
  setText,
  onSubmit,
  onAttach,
  onReset,
  onExport
}: {
  line: string;
  time: number;
  text: string;
  setText: (value: string) => void;
  onSubmit: (event?: React.FormEvent<HTMLFormElement>) => void;
  onAttach: () => void;
  onReset: () => void;
  onExport: () => void;
}) {
  return (
    <footer className="atelier-command-bar">
      <div className="atelier-director-mini">
        <div aria-hidden>
          <Volume2 size={18} />
        </div>
        <section>
          <span>DIRECTOR</span>
          <p>&quot;{line}&quot;</p>
        </section>
      </div>

      <form onSubmit={onSubmit} className="atelier-command-input">
        <button type="button" onClick={onAttach} aria-label="Attach visual reference">
          <Paperclip size={15} />
        </button>
        <input
          type="text"
          value={text}
          onChange={(event) => setText(event.target.value)}
          placeholder="speak, or type a direction..."
        />
        <button type="submit" aria-label="Send direction">
          <Send size={15} />
          Send
        </button>
      </form>

      <div className="atelier-waveform" aria-hidden>
        {[6, 16, 22, 12, 24, 8, 18, 10, 14].map((height, index) => (
          <span key={`${height}-${index}`} style={{ height }} />
        ))}
      </div>

      <div className="atelier-command-actions">
        <span>{formatSessionTime(time)} SESSION</span>
        <button type="button" onClick={onReset}>
          <RefreshCw size={13} />
          Reset stage
        </button>
        <button type="button" onClick={onExport}>
          <Clapperboard size={13} />
          Export artifact
        </button>
      </div>
    </footer>
  );
}

function formatSessionTime(seconds: number) {
  const minutes = Math.floor(seconds / 60);
  return `${String(minutes).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;
}

function DirectorAvatar({
  voiceState,
  line,
  step,
  avatarRef
}: {
  voiceState: VoiceState;
  line: string;
  step: DemoStep;
  avatarRef: RefObject<SpatialRealAvatarHandle | null>;
}) {
  const directorStatus = getDirectorStatus(step);
  const emotion = getDirectorEmotion(step);
  return (
    <section className="demo-card demo-avatar-card">
      <div className="demo-panel-heading">
        <div>
          <p>SpatialReal AI Director avatar</p>
          <h2>{directorStatus}</h2>
        </div>
        <Radio size={20} />
      </div>
      <div className={`demo-avatar-frame ${voiceState}`}>
        <SpatialRealAvatar ref={avatarRef} line={line} />
      </div>
      <div className="demo-director-meta" aria-label="AI Director state">
        <span>Director mode</span>
        <strong>Live Story Architect</strong>
        <span>Emotion</span>
        <strong>{emotion}</strong>
      </div>
      <blockquote>{line}</blockquote>
    </section>
  );
}

function TranscriptPanel({ transcript, step }: { transcript: StudioState['transcript']; step: DemoStep }) {
  const lines = transcript.length
    ? transcript.slice(-5)
    : [
        { id: 'stage_user', speaker: 'user' as const, text: step.youSay, final: true, timestamp: '' },
        { id: 'stage_director', speaker: 'director' as const, text: step.avatarLine, final: true, timestamp: '' }
      ];
  return (
    <section className="demo-card demo-transcript-card">
      <div className="demo-panel-heading">
        <div>
          <p>Conversation</p>
          <h2>Live interruption lane</h2>
        </div>
        <Mic2 size={20} />
      </div>
      <ol>
        {lines.map((line) => (
          <li key={line.id} className={line.speaker}>
            <span>{line.speaker}</span>
            <p>{line.text}</p>
          </li>
        ))}
      </ol>
    </section>
  );
}

function PanelStage({
  panels,
  reveal,
  sourceLabel
}: {
  panels: StoryPanel[];
  reveal: DemoStep['reveal'];
  sourceLabel: string;
}) {
  const visible = !['empty', 'prompt', 'agents'].includes(reveal);
  const generating = reveal === 'agents';
  const retconning = ['retcon', 'vision', 'canon', 'artifact'].includes(reveal);
  const boardPanels = panels.length ? panels : STAGE_PANELS;
  return (
    <section className={`demo-card demo-panel-stage ${visible ? 'revealed' : ''} ${generating ? 'generating' : ''}`}>
      <div className="demo-panel-heading">
        <div>
          <p>Episode Zero Stage</p>
          <h2>{visible ? 'Live manhwa panel board' : generating ? 'Sketching the first scene' : 'Awaiting spoken world seed'}</h2>
        </div>
        <span className="demo-source-chip">{sourceLabel}</span>
      </div>
      {visible || generating ? (
        <div className="demo-manhwa-grid">
          {boardPanels.slice(0, 4).map((panel, index) => (
            <article
              key={`${panel.id}-${index}`}
              className={`demo-manhwa-panel art-${index + 1} ${retconning && index >= 2 ? 'retcon-target' : ''}`}
              style={{ animationDelay: `${index * 140}ms` }}
            >
              {visible && panel.imageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={panel.imageUrl} alt={panel.caption ?? `Storyborn panel ${panel.order}`} />
              ) : (
                <div className="demo-panel-illustration">
                  <span />
                  <i />
                  <b />
                </div>
              )}
              <div className="demo-panel-caption">
                <strong>{panel.caption ?? panel.prompt ?? `Panel ${panel.order}`}</strong>
                <small>{visible ? panel.status === 'failed' ? 'cached storyboard' : panel.status : PANEL_PHASES[index]}</small>
              </div>
              {panel.speechBubbles.map((bubble) => (
                <em
                  key={bubble.id}
                  style={{ left: `${bubble.x * 100}%`, top: `${bubble.y * 100}%` }}
                >
                  {bubble.text}
                </em>
              ))}
            </article>
          ))}
        </div>
      ) : (
        <div className="demo-empty-board">
          <Sparkles size={32} />
          <p>The screen starts empty except the AI Director avatar.</p>
        </div>
      )}
      {retconning ? <InterruptionMoment reveal={reveal} /> : null}
    </section>
  );
}

function VoiceMoment({
  scene,
  reveal,
  onTrailer,
  videos
}: {
  scene?: StoryScene;
  reveal: DemoStep['reveal'];
  onTrailer: () => void;
  videos: VideoJob[];
}) {
  const visible = !['empty', 'prompt'].includes(reveal);
  return (
    <section className={`demo-card demo-voice-moment ${visible ? 'active' : ''}`}>
      <div>
        <p>Narration audio and character voices</p>
        <h2>{scene?.title ?? 'Episode Zero performance'}</h2>
      </div>
      <div className="demo-audio-row" aria-hidden>
        {Array.from({ length: 26 }).map((_, index) => (
          <span key={index} style={{ height: `${14 + ((index * 19) % 54)}px` }} />
        ))}
      </div>
      <div className="demo-voice-cast">
        <span>Narrator</span>
        <span>Ex Prince Kael</span>
        <span>The Glass Regent</span>
      </div>
      <button type="button" onClick={onTrailer}>
        <Film size={16} />
        {videos[0]?.status === 'ready' ? 'Open trailer' : 'Request trailer'}
      </button>
    </section>
  );
}

function InterruptionMoment({ reveal }: { reveal: DemoStep['reveal'] }) {
  const labels =
    reveal === 'retcon'
      ? ['Interrupt detected', 'Canon updating', 'Panels 3 and 4 regenerating', 'Dialogue rewritten']
      : ['Relationship changed', 'Voice lines updated', 'Canon version 2', 'Sister design locked'];
  return (
    <div className="demo-interruption-moment" aria-label="Live interruption moment">
      <div>
        <span>Before</span>
        <strong>The Glass Regent is the villain.</strong>
      </div>
      <GitBranch size={18} />
      <div>
        <span>After</span>
        <strong>The Glass Regent is secretly Kael&apos;s sister.</strong>
      </div>
      <ol>
        {labels.map((label) => (
          <li key={label}>{label}</li>
        ))}
      </ol>
    </div>
  );
}

function CanonSpine({
  world,
  characters,
  reveal,
  saveState
}: {
  world?: StoryWorld;
  characters: StoryCharacter[];
  reveal: DemoStep['reveal'];
  saveState: 'idle' | 'saving' | 'saved';
}) {
  const visible = !['empty', 'prompt', 'agents'].includes(reveal);
  const cast = visible ? characters.slice(0, 2) : STAGE_CHARACTERS;
  return (
    <section className="demo-card demo-canon-spine">
      <div className="demo-panel-heading">
        <div>
          <p>Canon Spine</p>
          <h2>Living memory</h2>
        </div>
        <Zap size={20} />
      </div>
      <ol>
        <li>
          <span>World</span>
          <strong>{visible ? world?.title ?? STAGE_WORLD.title : 'Awaiting birth'}</strong>
        </li>
        <li>
          <span>Main Cast</span>
          <strong>{cast.map((character) => character.name).join(' / ')}</strong>
        </li>
        <li className={['retcon', 'vision', 'canon', 'artifact'].includes(reveal) ? 'active' : ''}>
          <span>Canon Twist</span>
          <strong>Rival is secretly his sister</strong>
        </li>
        <li>
          <span>Mood</span>
          <strong>Lonely revenge</strong>
        </li>
        <li>
          <span>Next Beat</span>
          <strong>The rooftop confrontation</strong>
        </li>
        <li className={saveState === 'saved' ? 'active' : ''}>
          <span>Provenance</span>
          <strong>{saveState === 'saved' ? 'Canon saved' : 'Ready to save'}</strong>
        </li>
      </ol>
    </section>
  );
}

function WorldPanel({ world, reveal }: { world?: StoryWorld; reveal: DemoStep['reveal'] }) {
  const visible = !['empty', 'prompt', 'agents'].includes(reveal);
  return (
    <section className="demo-card demo-world-card">
      <div className="demo-panel-heading">
        <div>
          <p>World</p>
          <h2>{visible ? world?.title ?? STAGE_WORLD.title : 'World card'}</h2>
        </div>
        <BookOpen size={20} />
      </div>
      {visible ? (
        <>
          <p>{world?.logline ?? STAGE_WORLD.logline}</p>
          <div className="demo-tag-row">
            {(world?.locations?.length ? world.locations : STAGE_WORLD.locations).slice(0, 2).map((location) => (
              <span key={location.id}>{location.name}</span>
            ))}
          </div>
        </>
      ) : (
        <p className="demo-muted">Neo Seoul appears after the agents complete the first build.</p>
      )}
    </section>
  );
}

function CharacterPanel({
  characters,
  reveal
}: {
  characters: StoryCharacter[];
  reveal: DemoStep['reveal'];
}) {
  const visible = !['empty', 'prompt', 'agents'].includes(reveal);
  const cast = visible ? characters.slice(0, 3) : [];
  return (
    <section className="demo-card demo-character-card">
      <div className="demo-panel-heading">
        <div>
          <p>Characters</p>
          <h2>{visible ? 'Hero, rival, voices' : 'Character cards'}</h2>
        </div>
        <Users size={20} />
      </div>
      {cast.length ? (
        <div className="demo-cast-list">
          {cast.map((character) => (
            <article key={character.id}>
              <strong>{character.name}</strong>
              <span>{character.role}</span>
              <p>{character.motivation}</p>
            </article>
          ))}
        </div>
      ) : (
        <p className="demo-muted">Hero and rival appear with voice direction when the first output lands.</p>
      )}
    </section>
  );
}

function CanonPanel({
  canon,
  reveal,
  saveState
}: {
  canon: CanonEvent[];
  reveal: DemoStep['reveal'];
  saveState: 'idle' | 'saving' | 'saved';
}) {
  const visible = ['retcon', 'vision', 'canon', 'artifact'].includes(reveal);
  const rows = visible ? canon.slice(-4).reverse() : [];
  return (
    <section className="demo-card demo-canon-card">
      <div className="demo-panel-heading">
        <div>
          <p>Canon timeline</p>
          <h2>{saveState === 'saved' ? 'Saved provenance' : visible ? 'Family betrayal' : 'Canon memory'}</h2>
        </div>
        {saveState === 'saved' ? <BadgeCheck size={20} /> : <Link2 size={20} />}
      </div>
      {rows.length ? (
        <ol>
          {rows.map((event) => (
            <li key={event.id}>
              <span>v{event.version}</span>
              <p>{event.description}</p>
            </li>
          ))}
        </ol>
      ) : (
        <p className="demo-muted">The timeline updates when the rival becomes his sister.</p>
      )}
    </section>
  );
}

function VisionPanel({
  reveal,
  upload,
  onUpload
}: {
  reveal: DemoStep['reveal'];
  upload: UploadAsset | null;
  onUpload: (event: React.ChangeEvent<HTMLInputElement>) => void;
}) {
  const visible = ['vision', 'canon', 'artifact'].includes(reveal);
  return (
    <section className={`demo-card demo-vision-card ${visible ? 'active' : ''}`}>
      <div className="demo-panel-heading">
        <div>
          <p>Vision agent</p>
          <h2>Image reference</h2>
        </div>
        <ImagePlus size={20} />
      </div>
      <label>
        <input id="atelier-reference-upload" type="file" accept="image/*" onChange={onUpload} />
        <Upload size={16} />
        Upload reference
      </label>
      {upload ? (
        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={upload.dataUrl} alt={upload.name} />
          <figcaption>{upload.name}</figcaption>
        </figure>
      ) : (
        <div className="demo-reference-card" aria-hidden>
          <span />
          <p>silver hair - cold expression - ceremonial mask - blue neon lighting</p>
        </div>
      )}
    </section>
  );
}

function ActivityGrid({
  activity,
  reveal
}: {
  activity: AgentActivityEvent[];
  reveal: DemoStep['reveal'];
}) {
  const visible = !['empty', 'prompt'].includes(reveal);
  const rows = visible ? activity.slice(0, 10) : [];
  return rows.length ? (
    <ol className="demo-activity-grid">
      {rows.map((event, index) => (
        <li key={event.id} className={event.state}>
          <span>{event.agent} Agent</span>
          <strong>{event.message}</strong>
          <small>{event.state === 'running' ? 'active' : 'complete'}</small>
          {index < rows.length - 1 ? <ArrowRight size={14} aria-hidden /> : null}
        </li>
      ))}
    </ol>
  ) : (
    <div className="demo-empty-activity">
      <Loader2 size={20} />
      <p>Agents start after the judge gives the story idea.</p>
    </div>
  );
}

function StatusPill({ connected, label }: { connected: boolean; label: string }) {
  const Icon = connected ? Wifi : WifiOff;
  return (
    <span className={`demo-status-pill ${connected ? 'connected' : ''}`}>
      <Icon size={15} />
      {connected ? 'Live API' : 'Cache'} - {label}
    </span>
  );
}

function StatusBadges({ connected, saved }: { connected: boolean; saved: boolean }) {
  const badges = [
    'SpatialReal Avatar Live',
    connected ? 'Bodhi Agents Running' : 'Bodhi Agents Cached',
    'Z.AI Generating',
    'Voice AI Performing',
    saved ? 'Canon Saved' : 'Canon Ready'
  ];
  return (
    <div className="demo-status-badges" aria-label="Live system status">
      {badges.map((badge) => (
        <span key={badge}>{badge}</span>
      ))}
    </div>
  );
}

function getDirectorStatus(step: DemoStep) {
  if (step.id === 'retcon') return 'Interrupt detected';
  if (step.id === 'hook') return 'AI Director is listening';
  if (step.id === 'artifact') return 'Episode complete';
  return 'AI Director is speaking';
}

function getDirectorEmotion(step: DemoStep) {
  if (step.id === 'retcon' || step.id === 'vision') return 'family betrayal';
  if (step.id === 'idea' || step.id === 'agents') return 'cyberpunk tragedy';
  if (step.id === 'output') return 'lonely revenge';
  if (step.id === 'canon' || step.id === 'artifact') return 'canon memory';
  return 'anticipation';
}

function buildDisplayState(state: StudioState, cache: DemoCache | null, step: DemoStep) {
  const revealed = !['empty', 'prompt', 'agents'].includes(step.reveal);
  const liveHasStory = Boolean(state.world || state.characters.length || state.panels.length || state.canon.length);
  const sourceLabel = liveHasStory
    ? 'live event stream'
    : cache?.available
      ? `cached run ${cache.sessionId ?? ''}`.trim()
      : 'stage cache';

  const world = revealed ? state.world ?? cache?.world ?? STAGE_WORLD : undefined;
  const scene = revealed ? state.scene ?? cache?.scene ?? STAGE_SCENE : undefined;
  const characters = revealed ? fillCharacters(state.characters.length ? state.characters : cache?.characters ?? []) : [];
  const canon = ['retcon', 'vision', 'canon', 'artifact'].includes(step.reveal)
    ? fillCanon(state.canon.length ? state.canon : cache?.canon ?? [])
    : [];
  const panels = revealed ? fillPanels(state.panels.length ? state.panels : cache?.panels ?? []) : [];
  const videos = state.videos.length ? state.videos : cache?.videos ?? [];
  const activity = ['agents', 'world', 'retcon', 'vision', 'canon', 'artifact'].includes(step.reveal)
    ? SCRIPT_ACTIVITY
    : state.activity;

  return {
    sourceLabel,
    source: sourceLabel,
    world,
    scene,
    characters,
    panels,
    canon,
    videos,
    activity
  };
}

function toExportState(display: ReturnType<typeof buildDisplayState>, state: StudioState): StudioState {
  return {
    ...state,
    world: display.world,
    scene: display.scene,
    characters: display.characters,
    panels: display.panels,
    canon: display.canon,
    videos: display.videos
  };
}

function fillPanels(panels: StoryPanel[]): StoryPanel[] {
  const byOrder = new Map(panels.map((panel) => [panel.order, panel]));
  return [1, 2, 3, 4].map((order) => {
    const existing = byOrder.get(order);
    const fallback = STAGE_PANELS[order - 1];
    if (!existing) return fallback;
    return {
      ...fallback,
      id: existing.id,
      imageUrl: existing.imageUrl,
      provider: existing.provider,
      modelId: existing.modelId,
      generatedAt: existing.generatedAt,
      status: 'ready',
      error: existing.error
    };
  });
}

function fillCharacters(characters: StoryCharacter[]): StoryCharacter[] {
  if (characters.length === 0) return STAGE_CHARACTERS;
  const names = new Set(characters.map((character) => character.name.toLowerCase()));
  const missing = STAGE_CHARACTERS.filter((character) => !names.has(character.name.toLowerCase()));
  return [...characters, ...missing].slice(0, 4);
}

function fillCanon(canon: CanonEvent[]): CanonEvent[] {
  if (canon.length === 0) return STAGE_CANON;
  const hasTwist = canon.some((event) => event.eventType === 'twist_added');
  return hasTwist ? canon : [...canon, STAGE_CANON[1]];
}

function row(agent: AgentName, message: string): AgentActivityEvent {
  return {
    id: `stage_${agent.toLowerCase()}`,
    agent,
    state: agent === 'Panel' ? 'running' : 'completed',
    message,
    relatedIds: [],
    startedAt: '2026-04-27T00:00:00.000Z',
    completedAt: agent === 'Panel' ? undefined : '2026-04-27T00:00:01.000Z'
  };
}

function readLocalCache(): DemoCache | null {
  try {
    const raw = window.localStorage.getItem(DEMO_CACHE_KEY);
    return raw ? (JSON.parse(raw) as DemoCache) : null;
  } catch {
    return null;
  }
}

function writeLocalCache(cache: DemoCache) {
  try {
    window.localStorage.setItem(DEMO_CACHE_KEY, JSON.stringify(cache));
  } catch {
    /* localStorage is optional for the demo fallback */
  }
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener('error', () => reject(reader.error ?? new Error('Failed to read file.')));
    reader.addEventListener('load', () => resolve(String(reader.result)));
    reader.readAsDataURL(file);
  });
}
