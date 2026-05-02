/* =========================================================
   Hackathon-demo mock flow.
   Self-contained: nothing here is imported by the live studio
   so it can never leak into production state. The script
   defines a single deterministic episode + a sister-twist
   retcon sequence used to drive the cinematic demo timeline.
   ========================================================= */

export type DirectorState =
  | 'idle'
  | 'listening'
  | 'thinking'
  | 'speaking'
  | 'surprised'
  | 'rewriting';

export type AgentName =
  | 'Director'
  | 'World'
  | 'Character'
  | 'Scene'
  | 'Panel'
  | 'Voice'
  | 'Canon';

export type AgentStatus = 'idle' | 'queued' | 'running' | 'completed' | 'rewriting';

export interface AgentLane {
  name: AgentName;
  status: AgentStatus;
  output?: string;
  detail?: string;
}

export type PanelStatus =
  | 'empty'
  | 'sketching'
  | 'inking'
  | 'rendering'
  | 'voice-syncing'
  | 'ready'
  | 'regenerating';

export interface Bubble {
  who: 'Kael' | 'Glass Regent' | 'Narrator';
  text: string;
  emphasis?: 'whisper' | 'shout' | 'realize';
}

export interface PanelMock {
  order: 1 | 2 | 3 | 4;
  scene: 'rooftop-wide' | 'kael-close' | 'over-shoulder' | 'regent-mask';
  caption: string;
  bubbles: Bubble[];
  /** When true, this is the post-retcon variant. */
  retconned?: boolean;
  /** Real generated comic image served from `/public/demo/`. */
  imageUrl: string;
}

export const WORLD = {
  title: 'Neo Seoul, 2149',
  tagline: 'A drowned megalopolis where monks hack the divine.',
  rules: [
    'No royals are allowed on the surface',
    'The Synod owns every signal',
    'Memory is the only currency'
  ],
  mood: 'Lonely revenge'
};

export const CAST = [
  {
    name: 'Kael',
    role: 'Failed prince, hacker monk',
    motivation: 'Reclaim what was taken',
    voice: 'low, monastic, frayed at the edges',
    visual: 'tall, undercut hair, white-and-soot robes, scar across left brow'
  },
  {
    name: 'The Glass Regent',
    role: 'Rival',
    motivation: 'Hold the throne at any cost',
    voice: 'cold, mirrored, cathedral-tall',
    visual: 'mirrored mask that reflects whoever speaks to them'
  }
];

export const RELATIONSHIP_INITIAL = {
  fromName: 'Kael',
  toName: 'The Glass Regent',
  label: 'rival'
};

export const RELATIONSHIP_RETCON = {
  fromName: 'Kael',
  toName: 'The Glass Regent',
  label: 'secret sister',
  twist: 'The Glass Regent is secretly Kael’s sister.'
};

export const PANELS_INITIAL: PanelMock[] = [
  {
    order: 1,
    scene: 'rooftop-wide',
    imageUrl: '/demo/2.png',
    caption: 'The studio wakes. Walls of finished panels lit by neon rain.',
    bubbles: [
      { who: 'Narrator', text: 'In a city that forgot its kings, one returned for what was taken.' }
    ]
  },
  {
    order: 2,
    scene: 'kael-close',
    imageUrl: '/demo/1.png',
    caption: 'Kael steps out of the altar, hand raised against the light.',
    bubbles: [{ who: 'Kael', text: 'I came back for the crown.', emphasis: 'whisper' }]
  },
  {
    order: 3,
    scene: 'over-shoulder',
    imageUrl: '/demo/6.png',
    caption: 'The Glass Regent, back to camera, conducting the throne-room.',
    bubbles: [
      { who: 'Kael', text: 'You took my throne.' },
      { who: 'Glass Regent', text: 'You left it bleeding.' }
    ]
  },
  {
    order: 4,
    scene: 'regent-mask',
    imageUrl: '/demo/3.png',
    caption: 'The Synod network bares its lattice — every signal owned, watched.',
    bubbles: [
      { who: 'Glass Regent', text: 'You think you came alone, brother?', emphasis: 'realize' }
    ]
  }
];

export const PANELS_RETCON: Record<3 | 4, PanelMock> = {
  3: {
    order: 3,
    scene: 'over-shoulder',
    imageUrl: '/demo/4.png',
    caption: 'The Regent turns. The face that meets him is one he already knows.',
    retconned: true,
    bubbles: [
      { who: 'Kael', text: 'You took my throne.' },
      { who: 'Glass Regent', text: 'You left us both bleeding.' }
    ]
  },
  4: {
    order: 4,
    scene: 'regent-mask',
    imageUrl: '/demo/5.png',
    caption: 'The mask falls. The reflection isn’t a stranger — it’s family.',
    retconned: true,
    bubbles: [
      { who: 'Glass Regent', text: 'You think you came alone…', emphasis: 'whisper' },
      { who: 'Glass Regent', text: 'sister?', emphasis: 'realize' }
    ]
  }
};

/* =========================================================
   Trailer keyframes — the Seedance 2.0 cut.
   Each frame is held for `duration` ms, with a Ken Burns pan
   defined by `from` → `to` (translate + scale percentages).
   The trailer renders these as crossfading <img>s so the demo
   feels like a real rendered short rather than a slideshow.
   ========================================================= */
export interface TrailerFrame {
  src: string;
  duration: number;
  from: { scale: number; x: number; y: number };
  to: { scale: number; x: number; y: number };
  caption: string;
}

export const TRAILER_FRAMES_INITIAL: TrailerFrame[] = [
  {
    src: '/demo/2.png',
    duration: 1800,
    from: { scale: 1.06, x: -2, y: -1 },
    to: { scale: 1.14, x: 2, y: 1 },
    caption: 'NEO SEOUL · 2149'
  },
  {
    src: '/demo/1.png',
    duration: 1700,
    from: { scale: 1.18, x: 0, y: -3 },
    to: { scale: 1.04, x: 0, y: 1 },
    caption: 'A failed prince returns'
  },
  {
    src: '/demo/6.png',
    duration: 1800,
    from: { scale: 1.04, x: -3, y: 1 },
    to: { scale: 1.16, x: 3, y: -1 },
    caption: 'The Glass Regent rules the network'
  },
  {
    src: '/demo/3.png',
    duration: 1500,
    from: { scale: 1.1, x: 0, y: -2 },
    to: { scale: 1.0, x: 0, y: 2 },
    caption: 'Every signal is owned'
  }
];

export const TRAILER_FRAMES_RETCON: TrailerFrame[] = [
  ...TRAILER_FRAMES_INITIAL.slice(0, 2),
  {
    src: '/demo/4.png',
    duration: 2000,
    from: { scale: 1.12, x: 2, y: -1 },
    to: { scale: 1.0, x: -2, y: 0 },
    caption: 'The Regent turns'
  },
  {
    src: '/demo/5.png',
    duration: 2200,
    from: { scale: 1.18, x: -2, y: 0 },
    to: { scale: 1.02, x: 2, y: 1 },
    caption: '“Brother, sister, the same wound.”'
  }
];

/* ---------------- Sponsor strip ---------------- */
export const SPONSORS = [
  { id: 'spatial', label: 'SpatialReal Avatar', state: 'live' as const },
  { id: 'bodhi', label: 'Bodhi Agents', state: 'idle' as const },
  { id: 'zai', label: 'Z.AI Generating', state: 'idle' as const },
  { id: 'voice', label: 'Voice AI Performing', state: 'idle' as const },
  { id: 'canon', label: 'Canon', state: 'idle' as const }
] as const;

/* ---------------- Director script ---------------- */
export const DIRECTOR_LINES = {
  greeting: 'Whenever you are ready. Speak a world into existence.',
  acknowledged:
    'Beautiful. I hear cyberpunk tragedy, fallen royalty, and spiritual revenge.',
  panelsBuilding: 'Building the rooftop. Casting the monk and his shadow.',
  episodeReady:
    'Episode Zero is alive. Four panels. One scene. A monk on the edge of his city.',
  interruptHeard: 'Hold on—',
  retconAcknowledged:
    'That changes the emotional core. The betrayal becomes a family wound.',
  finalLine:
    'Canon saved. The Regent is now his sister. The next breath the audience takes is the next page.'
};

export const USER_LINES = {
  seed:
    'Make a dark fantasy manhwa about a failed prince who becomes a hacker monk in future Seoul. Revenge, but make him lonely.',
  retcon: 'Wait. Make the rival secretly his sister.'
};

/* ---------------- Pipeline default ---------------- */
export const PIPELINE_INITIAL: AgentLane[] = [
  { name: 'Director', status: 'idle' },
  { name: 'World', status: 'idle' },
  { name: 'Character', status: 'idle' },
  { name: 'Scene', status: 'idle' },
  { name: 'Panel', status: 'idle' },
  { name: 'Voice', status: 'idle' },
  { name: 'Canon', status: 'idle' }
];

/* ---------------- Phase script ---------------- */
/** Each entry runs `delayMs` after the previous one. Used to drive
 *  setTimeout chains without nested callbacks. */
export type Step =
  | { kind: 'user-speaks'; delayMs: number }
  | { kind: 'director-line'; delayMs: number; line: keyof typeof DIRECTOR_LINES }
  | { kind: 'agent'; delayMs: number; name: AgentName; status: AgentStatus; output?: string }
  | { kind: 'world-ready'; delayMs: number }
  | { kind: 'cast-ready'; delayMs: number }
  | { kind: 'scene-ready'; delayMs: number }
  | { kind: 'panel'; delayMs: number; order: 1 | 2 | 3 | 4; status: PanelStatus }
  | { kind: 'voice-ready'; delayMs: number }
  | { kind: 'arm-interrupt'; delayMs: number }
  | { kind: 'sponsor'; delayMs: number; id: string; state: 'idle' | 'live' | 'pulse' }
  | { kind: 'mark-canon-saved'; delayMs: number }
  | { kind: 'finished'; delayMs: number };

export const OPENING_SCRIPT: Step[] = [
  { kind: 'user-speaks', delayMs: 600 },
  { kind: 'agent', delayMs: 1200, name: 'Director', status: 'running' },
  { kind: 'sponsor', delayMs: 100, id: 'bodhi', state: 'live' },
  { kind: 'director-line', delayMs: 1500, line: 'acknowledged' },
  { kind: 'agent', delayMs: 200, name: 'Director', status: 'completed', output: 'cinematic intent received' },

  { kind: 'agent', delayMs: 600, name: 'World', status: 'running' },
  { kind: 'sponsor', delayMs: 100, id: 'zai', state: 'live' },
  { kind: 'world-ready', delayMs: 1700 },
  { kind: 'agent', delayMs: 100, name: 'World', status: 'completed', output: 'Neo Seoul, 2149' },

  { kind: 'agent', delayMs: 400, name: 'Character', status: 'running' },
  { kind: 'cast-ready', delayMs: 1500 },
  { kind: 'agent', delayMs: 100, name: 'Character', status: 'completed', output: '2 leads cast' },

  { kind: 'agent', delayMs: 400, name: 'Scene', status: 'running' },
  { kind: 'scene-ready', delayMs: 1300 },
  { kind: 'agent', delayMs: 100, name: 'Scene', status: 'completed', output: 'Rooftop Vow' },

  { kind: 'agent', delayMs: 400, name: 'Panel', status: 'running' },
  { kind: 'director-line', delayMs: 200, line: 'panelsBuilding' },

  // Panel 1
  { kind: 'panel', delayMs: 200, order: 1, status: 'sketching' },
  { kind: 'panel', delayMs: 700, order: 1, status: 'inking' },
  { kind: 'panel', delayMs: 700, order: 1, status: 'rendering' },
  { kind: 'panel', delayMs: 800, order: 1, status: 'ready' },

  // Panel 2 (overlap with panel 1's last frames)
  { kind: 'panel', delayMs: 100, order: 2, status: 'sketching' },
  { kind: 'panel', delayMs: 700, order: 2, status: 'inking' },
  { kind: 'panel', delayMs: 700, order: 2, status: 'rendering' },
  { kind: 'panel', delayMs: 800, order: 2, status: 'ready' },

  // Panel 3
  { kind: 'panel', delayMs: 100, order: 3, status: 'sketching' },
  { kind: 'panel', delayMs: 700, order: 3, status: 'inking' },
  { kind: 'panel', delayMs: 700, order: 3, status: 'rendering' },
  { kind: 'panel', delayMs: 800, order: 3, status: 'ready' },

  // Panel 4
  { kind: 'panel', delayMs: 100, order: 4, status: 'sketching' },
  { kind: 'panel', delayMs: 700, order: 4, status: 'inking' },
  { kind: 'panel', delayMs: 700, order: 4, status: 'rendering' },
  { kind: 'panel', delayMs: 800, order: 4, status: 'ready' },

  { kind: 'agent', delayMs: 200, name: 'Panel', status: 'completed', output: '4 panels ready' },

  { kind: 'agent', delayMs: 400, name: 'Voice', status: 'running' },
  { kind: 'sponsor', delayMs: 100, id: 'voice', state: 'live' },
  { kind: 'voice-ready', delayMs: 1500 },
  { kind: 'agent', delayMs: 100, name: 'Voice', status: 'completed', output: 'narration synced' },

  { kind: 'mark-canon-saved', delayMs: 200 },
  { kind: 'sponsor', delayMs: 100, id: 'canon', state: 'live' },

  { kind: 'director-line', delayMs: 600, line: 'episodeReady' },
  { kind: 'arm-interrupt', delayMs: 1200 },
  { kind: 'finished', delayMs: 200 }
];

export const RETCON_SCRIPT: Step[] = [
  { kind: 'agent', delayMs: 200, name: 'Director', status: 'running' },
  { kind: 'director-line', delayMs: 400, line: 'interruptHeard' },
  { kind: 'user-speaks', delayMs: 1500 },

  { kind: 'agent', delayMs: 700, name: 'Canon', status: 'running' },
  { kind: 'agent', delayMs: 1200, name: 'Canon', status: 'completed', output: 'sister twist saved' },

  { kind: 'agent', delayMs: 200, name: 'Character', status: 'rewriting' },
  { kind: 'agent', delayMs: 1100, name: 'Character', status: 'completed', output: 'relationship updated' },

  { kind: 'agent', delayMs: 200, name: 'Panel', status: 'rewriting' },
  { kind: 'panel', delayMs: 100, order: 3, status: 'regenerating' },
  { kind: 'panel', delayMs: 100, order: 4, status: 'regenerating' },
  { kind: 'panel', delayMs: 1500, order: 3, status: 'ready' },
  { kind: 'panel', delayMs: 700, order: 4, status: 'ready' },
  { kind: 'agent', delayMs: 200, name: 'Panel', status: 'completed', output: '2 panels regenerated' },

  { kind: 'agent', delayMs: 200, name: 'Voice', status: 'rewriting' },
  { kind: 'agent', delayMs: 900, name: 'Voice', status: 'completed', output: 'voice line redirected' },

  { kind: 'director-line', delayMs: 300, line: 'retconAcknowledged' },
  { kind: 'director-line', delayMs: 2200, line: 'finalLine' },
  { kind: 'agent', delayMs: 200, name: 'Director', status: 'completed' },
  { kind: 'finished', delayMs: 200 }
];
