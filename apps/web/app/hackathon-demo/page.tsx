'use client';

import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import styles from './demo.module.css';
import { PanelArt } from './PanelArt';
import { TrailerCinematic } from './TrailerCinematic';
import {
  CAST,
  DIRECTOR_LINES,
  OPENING_SCRIPT,
  PANELS_INITIAL,
  PANELS_RETCON,
  PIPELINE_INITIAL,
  RELATIONSHIP_INITIAL,
  RELATIONSHIP_RETCON,
  RETCON_SCRIPT,
  SPONSORS,
  USER_LINES,
  WORLD,
  type AgentLane,
  type AgentName,
  type AgentStatus,
  type Bubble,
  type DirectorState,
  type PanelMock,
  type PanelStatus,
  type Step
} from './script';

/* =========================================================
   /hackathon-demo
   Self-contained cinematic demo. Mock-only: this page is
   never reachable from the main studio and does not import
   anything from `@storyborn/voice` or trigger any real
   provider calls. Voice playback uses the browser's built-in
   `speechSynthesis` so the demo has audio without any keys.
   ========================================================= */

interface DemoState {
  director: DirectorState;
  directorLineKey: keyof typeof DIRECTOR_LINES | null;
  userLineKey: keyof typeof USER_LINES | null;
  worldVisible: boolean;
  castVisible: boolean;
  sceneVisible: boolean;
  voiceReady: boolean;
  panels: Record<1 | 2 | 3 | 4, { status: PanelStatus; data: PanelMock; fresh: boolean }>;
  pipeline: AgentLane[];
  sponsors: Record<string, 'idle' | 'live' | 'pulse'>;
  canonSaved: boolean;
  retconned: boolean;
  interruptArmed: boolean;
  finishedOpening: boolean;
  finishedRetcon: boolean;
}

const INITIAL_PANELS = PANELS_INITIAL.reduce(
  (acc, p) => {
    acc[p.order] = { status: 'empty' as PanelStatus, data: p, fresh: false };
    return acc;
  },
  {} as DemoState['panels']
);

const INITIAL_SPONSORS = SPONSORS.reduce(
  (acc, s) => {
    acc[s.id] = s.state;
    return acc;
  },
  {} as Record<string, 'idle' | 'live' | 'pulse'>
);

const INITIAL_STATE: DemoState = {
  director: 'idle',
  directorLineKey: null,
  userLineKey: null,
  worldVisible: false,
  castVisible: false,
  sceneVisible: false,
  voiceReady: false,
  panels: INITIAL_PANELS,
  pipeline: PIPELINE_INITIAL,
  sponsors: INITIAL_SPONSORS,
  canonSaved: false,
  retconned: false,
  interruptArmed: false,
  finishedOpening: false,
  finishedRetcon: false
};

type Action =
  | { type: 'reset' }
  | { type: 'apply'; step: Step }
  | { type: 'arm-interrupt' }
  | { type: 'mark-retcon-pending' };

function freshenAll(panels: DemoState['panels']) {
  const next: DemoState['panels'] = {} as DemoState['panels'];
  for (const k of [1, 2, 3, 4] as const) next[k] = { ...panels[k], fresh: false };
  return next;
}

function reducer(state: DemoState, action: Action): DemoState {
  switch (action.type) {
    case 'reset':
      return INITIAL_STATE;
    case 'arm-interrupt':
      return { ...state, interruptArmed: true };
    case 'mark-retcon-pending':
      return { ...state, retconned: true };
    case 'apply': {
      const { step } = action;
      switch (step.kind) {
        case 'user-speaks':
          return {
            ...state,
            director: 'listening',
            userLineKey: state.retconned ? 'retcon' : 'seed'
          };
        case 'director-line':
          return {
            ...state,
            director:
              step.line === 'interruptHeard'
                ? 'surprised'
                : step.line === 'retconAcknowledged' || step.line === 'finalLine'
                  ? 'rewriting'
                  : 'speaking',
            directorLineKey: step.line
          };
        case 'agent': {
          const next = state.pipeline.map((lane) =>
            lane.name === step.name
              ? {
                  ...lane,
                  status: step.status,
                  output: step.output ?? lane.output
                }
              : lane
          );
          return { ...state, pipeline: next };
        }
        case 'world-ready':
          return { ...state, worldVisible: true };
        case 'cast-ready':
          return { ...state, castVisible: true };
        case 'scene-ready':
          return { ...state, sceneVisible: true };
        case 'panel': {
          const order = step.order;
          const isReady = step.status === 'ready';
          const isRegen = step.status === 'regenerating';
          const data =
            state.retconned && (order === 3 || order === 4) && isReady
              ? PANELS_RETCON[order]
              : state.panels[order].data;
          const cleared = freshenAll(state.panels);
          cleared[order] = {
            status: step.status,
            data,
            fresh: isReady && state.panels[order].status !== 'ready'
          };
          return {
            ...state,
            panels: cleared,
            director: isRegen ? 'rewriting' : state.director
          };
        }
        case 'voice-ready':
          return { ...state, voiceReady: true };
        case 'arm-interrupt':
          return { ...state, interruptArmed: true, director: 'idle' };
        case 'sponsor':
          return { ...state, sponsors: { ...state.sponsors, [step.id]: step.state } };
        case 'mark-canon-saved':
          return { ...state, canonSaved: true };
        case 'finished':
          if (state.retconned) return { ...state, finishedRetcon: true, director: 'idle' };
          return { ...state, finishedOpening: true };
      }
    }
  }
}

/* ---------------- Voice playback ---------------- */

function useVoice(muted: boolean) {
  const [available, setAvailable] = useState(false);
  const voiceRef = useRef<SpeechSynthesisVoice | null>(null);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!('speechSynthesis' in window)) return;
    setAvailable(true);
    const pickVoice = () => {
      const voices = window.speechSynthesis.getVoices();
      // Prefer an English male voice if present, else first English, else first available.
      voiceRef.current =
        voices.find((v) => /en-(GB|US)/i.test(v.lang) && /male|daniel|fred|alex/i.test(v.name)) ??
        voices.find((v) => /^en/i.test(v.lang)) ??
        voices[0] ??
        null;
    };
    pickVoice();
    window.speechSynthesis.onvoiceschanged = pickVoice;
    return () => {
      window.speechSynthesis.cancel();
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, []);

  const speak = useCallback(
    (text: string, opts?: { rate?: number; pitch?: number }) => {
      if (muted || !available || typeof window === 'undefined') return;
      try {
        window.speechSynthesis.cancel();
        const u = new SpeechSynthesisUtterance(text);
        if (voiceRef.current) u.voice = voiceRef.current;
        u.rate = opts?.rate ?? 0.96;
        u.pitch = opts?.pitch ?? 0.92;
        u.volume = 1;
        window.speechSynthesis.speak(u);
      } catch {
        /* speechSynthesis can throw on autoplay restrictions; ignore. */
      }
    },
    [available, muted]
  );

  const cancel = useCallback(() => {
    if (typeof window === 'undefined') return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      /* ignore */
    }
  }, []);

  return { speak, cancel, available };
}

/* ---------------- Page ---------------- */

export default function HackathonDemoPage() {
  const [state, dispatch] = useReducer(reducer, INITIAL_STATE);
  const [running, setRunning] = useState(false);
  const [muted, setMuted] = useState(false);
  const [trailerState, setTrailerState] = useState<'idle' | 'rendering' | 'playing'>('idle');
  const [trailerProgress, setTrailerProgress] = useState(0);
  const timeoutsRef = useRef<ReturnType<typeof setTimeout>[]>([]);
  const trailerTimers = useRef<ReturnType<typeof setTimeout>[]>([]);

  const { speak, cancel } = useVoice(muted);

  const clearAllTimeouts = () => {
    for (const t of timeoutsRef.current) clearTimeout(t);
    timeoutsRef.current = [];
  };
  const clearTrailerTimers = () => {
    for (const t of trailerTimers.current) clearTimeout(t);
    trailerTimers.current = [];
  };

  /* Run a Step[] script against the reducer. Each step's delayMs is relative
     to the previous step's firing — so the script reads chronologically. */
  const runScript = useCallback(
    (script: Step[], onDone?: () => void) => {
      let cumulative = 0;
      for (const step of script) {
        cumulative += step.delayMs;
        const t = setTimeout(() => {
          dispatch({ type: 'apply', step });
          if (step.kind === 'director-line') {
            speak(DIRECTOR_LINES[step.line]);
          }
          if (step.kind === 'user-speaks') {
            // Use a slightly different rate so user voice reads as "user".
            speak(state.retconned ? USER_LINES.retcon : USER_LINES.seed, {
              rate: 1.02,
              pitch: 1.05
            });
          }
          if (step.kind === 'finished') onDone?.();
        }, cumulative);
        timeoutsRef.current.push(t);
      }
    },
    [speak, state.retconned]
  );

  useEffect(() => {
    return () => {
      clearAllTimeouts();
      clearTrailerTimers();
      cancel();
    };
  }, [cancel]);

  function handleBegin() {
    if (running) return;
    clearAllTimeouts();
    setRunning(true);
    runScript(OPENING_SCRIPT, () => setRunning(false));
  }

  function handleInterrupt() {
    if (!state.interruptArmed) return;
    clearAllTimeouts();
    cancel();
    dispatch({ type: 'mark-retcon-pending' });
    setRunning(true);
    runScript(RETCON_SCRIPT, () => setRunning(false));
  }

  function handleRestart() {
    clearAllTimeouts();
    clearTrailerTimers();
    cancel();
    setRunning(false);
    setTrailerState('idle');
    setTrailerProgress(0);
    dispatch({ type: 'reset' });
  }

  function handleGenerateTrailer() {
    setTrailerState('rendering');
    setTrailerProgress(0);
    speak(
      'Rendering Episode Zero through Seedance two point oh. Six seconds, sixteen by nine, seven twenty p.',
      { rate: 0.98, pitch: 0.9 }
    );
    let pct = 0;
    const tick = () => {
      pct = Math.min(100, pct + 4 + Math.random() * 6);
      setTrailerProgress(Math.round(pct));
      if (pct < 100) {
        const t = setTimeout(tick, 220);
        trailerTimers.current.push(t);
      } else {
        const t = setTimeout(() => {
          setTrailerState('playing');
          speak(
            'Episode zero. The fallen prince meets the mirror that wears his sister’s face.',
            { rate: 0.94, pitch: 0.88 }
          );
        }, 400);
        trailerTimers.current.push(t);
      }
    };
    tick();
  }

  function closeTrailer() {
    clearTrailerTimers();
    cancel();
    setTrailerState('idle');
    setTrailerProgress(0);
  }

  return (
    <div className={styles.shell}>
      <Topbar
        sponsors={state.sponsors}
        running={running}
        muted={muted}
        finishedOpening={state.finishedOpening}
        finishedRetcon={state.finishedRetcon}
        interruptArmed={state.interruptArmed}
        onBegin={handleBegin}
        onInterrupt={handleInterrupt}
        onRestart={handleRestart}
        onToggleMute={() => setMuted((m) => !m)}
        onGenerateTrailer={handleGenerateTrailer}
      />
      <section className={styles.main}>
        <DirectorCol state={state} />
        <CenterStage state={state} />
        <CanonSpine state={state} />
        <PipelineStrip lanes={state.pipeline} />
      </section>
      {trailerState !== 'idle' ? (
        <TrailerOverlay
          state={trailerState}
          progress={trailerProgress}
          retconned={state.retconned}
          onClose={closeTrailer}
        />
      ) : null}
    </div>
  );
}

/* ---------------- Top bar ---------------- */

function Topbar({
  sponsors,
  running,
  muted,
  finishedOpening,
  finishedRetcon,
  interruptArmed,
  onBegin,
  onInterrupt,
  onRestart,
  onToggleMute,
  onGenerateTrailer
}: {
  sponsors: Record<string, 'idle' | 'live' | 'pulse'>;
  running: boolean;
  muted: boolean;
  finishedOpening: boolean;
  finishedRetcon: boolean;
  interruptArmed: boolean;
  onBegin: () => void;
  onInterrupt: () => void;
  onRestart: () => void;
  onToggleMute: () => void;
  onGenerateTrailer: () => void;
}) {
  return (
    <header className={styles.topbar}>
      <div className={styles.brand}>
        <span className={styles.brandMark} aria-hidden />
        <div className={styles.brandText}>
          <strong>STORYBORN</strong>
          <span>Speak a world into existence — change it live</span>
        </div>
      </div>
      <div className={styles.sponsorRow}>
        {SPONSORS.map((s) => (
          <span key={s.id} className={styles.sponsorBadge} data-state={sponsors[s.id]}>
            <i className={styles.sponsorDot} />
            {s.label}
          </span>
        ))}
      </div>
      <div className={styles.controls}>
        <button className={styles.btn} type="button" onClick={onToggleMute} aria-pressed={muted}>
          {muted ? 'Voice off' : 'Voice on'}
        </button>
        {!finishedOpening ? (
          <button
            className={`${styles.btn} ${styles.btnPrimary}`}
            type="button"
            onClick={onBegin}
            disabled={running}
          >
            {running ? 'Episode rolling…' : 'Begin Episode Zero'}
          </button>
        ) : null}
        {interruptArmed && !finishedRetcon ? (
          <button
            className={`${styles.btn} ${styles.btnInterrupt}`}
            type="button"
            onClick={onInterrupt}
            disabled={running}
          >
            Interrupt: rival is secretly his sister
          </button>
        ) : null}
        {finishedRetcon ? (
          <button
            className={`${styles.btn} ${styles.btnPrimary}`}
            type="button"
            onClick={onGenerateTrailer}
          >
            Render with Seedance 2.0
          </button>
        ) : null}
        {(finishedOpening || finishedRetcon) ? (
          <button className={styles.btn} type="button" onClick={onRestart}>
            Restart
          </button>
        ) : null}
      </div>
    </header>
  );
}

/* ---------------- Director column ---------------- */

function DirectorCol({ state }: { state: DemoState }) {
  const directorText = state.directorLineKey
    ? DIRECTOR_LINES[state.directorLineKey]
    : 'Whenever you are ready. Speak a world into existence.';
  const userText = state.userLineKey ? USER_LINES[state.userLineKey] : null;
  return (
    <aside className={styles.directorCol}>
      <div className={styles.directorBadge}>
        <span>SpatialReal Director</span>
        <strong>{state.director.toUpperCase()}</strong>
      </div>
      <div className={styles.avatarStage}>
        <div className={styles.avatarOrb} data-state={state.director}>
          <span className={styles.avatarMonogram}>S</span>
        </div>
        <div className={styles.directorMeter} aria-hidden>
          <i /><i /><i /><i /><i /><i /><i />
        </div>
      </div>
      <div className={styles.directorLine}>
        <div className="who" style={{
          fontSize: 10,
          letterSpacing: '0.32em',
          textTransform: 'uppercase',
          color: 'var(--coral-soft)',
          marginBottom: 8
        }}>
          AI Director · {state.director}
        </div>
        <p>{directorText}</p>
        {userText ? (
          <div className={styles.userBubble}>
            <div className="who" style={{
              fontSize: 10,
              letterSpacing: '0.32em',
              textTransform: 'uppercase',
              color: 'var(--cyan)',
              marginBottom: 6
            }}>
              You · {state.userLineKey === 'retcon' ? 'interruption detected' : 'speaking'}
            </div>
            <p>"{userText}"</p>
          </div>
        ) : null}
      </div>
    </aside>
  );
}

/* ---------------- Center stage ---------------- */

function CenterStage({ state }: { state: DemoState }) {
  const stageTitle = !state.sceneVisible
    ? state.directorLineKey
      ? 'Episode Zero · staging…'
      : 'Episode Zero · waiting for your direction'
    : 'Episode Zero · Rooftop Vow';
  const stageMeta = useMemo(() => {
    if (state.finishedRetcon) return ['SISTER TWIST CUT', 'CANON v0.04', 'VOICE LOCKED'];
    if (state.canonSaved) return ['ROOFTOP VOW', 'CANON v0.03', 'VOICE LOCKED'];
    if (state.sceneVisible) return ['ROOFTOP VOW', 'PANELS RENDERING'];
    if (state.worldVisible) return ['NEO SEOUL · 2149', 'CASTING'];
    return ['LIVE STAGE'];
  }, [state.canonSaved, state.finishedRetcon, state.sceneVisible, state.worldVisible]);

  return (
    <section className={styles.centerCol}>
      <header className={styles.stageHeader}>
        <div>
          <span className={styles.label}>Hero stage · live manhwa</span>
          <h1>
            {stageTitle.split('·')[0]}
            {stageTitle.includes('·') ? (
              <em> · {stageTitle.split('·').slice(1).join('·').trim()}</em>
            ) : null}
          </h1>
        </div>
        <div className={styles.stageMeta}>
          {stageMeta.map((m) => (
            <span key={m}>{m}</span>
          ))}
        </div>
      </header>
      <div className={styles.panelStage}>
        {([1, 2, 3, 4] as const).map((order) => (
          <PanelTile key={order} entry={state.panels[order]} />
        ))}
      </div>
    </section>
  );
}

function PanelTile({
  entry
}: {
  entry: { status: PanelStatus; data: PanelMock; fresh: boolean };
}) {
  const stepLabel: Record<PanelStatus, string> = {
    empty: 'Awaiting scene',
    sketching: 'Sketching scene',
    inking: 'Inking characters',
    rendering: 'Adding light',
    'voice-syncing': 'Voice syncing',
    ready: '',
    regenerating: 'Rewriting on canon'
  };
  return (
    <article className={styles.panel} data-status={entry.status} data-fresh={entry.fresh}>
      <div className={styles.panelArt}>
        <PanelArt panel={entry.data} />
        {entry.status === 'ready' ? <Bubbles bubbles={entry.data.bubbles} who={entry.data.bubbles[0]?.who} /> : null}
      </div>
      <div className={styles.panelOverlay}>
        <span className={styles.step}>Panel {entry.data.order}</span>
        <span className={styles.stepLabel}>{stepLabel[entry.status] || 'Ready'}</span>
        {entry.status !== 'ready' ? <span className={styles.pencil} /> : null}
      </div>
      <div className={styles.panelChrome}>
        <span>Panel {entry.data.order}</span>
        <strong>{entry.data.retconned ? 'rewritten · sister twist' : entry.data.caption.slice(0, 36)}</strong>
      </div>
    </article>
  );
}

function Bubbles({ bubbles }: { bubbles: Bubble[]; who?: Bubble['who'] }) {
  return (
    <div className={styles.bubbles}>
      {bubbles.map((b, i) => (
        <span key={i} className={styles.bubble} data-who={b.who} data-emphasis={b.emphasis ?? 'normal'}>
          <strong style={{
            fontStyle: 'normal',
            fontFamily: 'inherit',
            fontWeight: 800,
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            fontSize: 9,
            opacity: 0.6,
            marginRight: 6
          }}>
            {b.who === 'Glass Regent' ? 'Regent' : b.who}
          </strong>
          {b.text}
        </span>
      ))}
    </div>
  );
}

/* ---------------- Canon spine ---------------- */

function CanonSpine({ state }: { state: DemoState }) {
  return (
    <aside className={styles.canonCol}>
      <div className={styles.canonBlock} data-fresh={state.worldVisible && !state.castVisible}>
        <h3>World</h3>
        <h4>{state.worldVisible ? WORLD.title : '—'}</h4>
        {state.worldVisible ? (
          <>
            <p>{WORLD.tagline}</p>
            <ul>
              {WORLD.rules.slice(0, 2).map((r) => (
                <li key={r}>· {r}</li>
              ))}
            </ul>
          </>
        ) : (
          <p>Awaiting world.updated</p>
        )}
      </div>

      <div className={styles.canonBlock} data-fresh={state.castVisible && !state.sceneVisible}>
        <h3>Main Cast</h3>
        {state.castVisible ? (
          <ul>
            {CAST.map((c) => (
              <li key={c.name} className={styles.castRow} data-fresh={state.castVisible && !state.sceneVisible}>
                <strong>{c.name}</strong>
                <span>{c.role.split(',')[0]}</span>
              </li>
            ))}
          </ul>
        ) : (
          <p>Awaiting characters.updated</p>
        )}
      </div>

      <div className={styles.canonBlock}>
        <h3>Relationship</h3>
        <div className={styles.relationshipLine}>
          <strong>{(state.retconned ? RELATIONSHIP_RETCON : RELATIONSHIP_INITIAL).fromName}</strong>
          <span className={styles.arrow} />
          <em>{(state.retconned ? RELATIONSHIP_RETCON : RELATIONSHIP_INITIAL).label}</em>
          <span className={styles.arrow} />
          <strong>{(state.retconned ? RELATIONSHIP_RETCON : RELATIONSHIP_INITIAL).toName}</strong>
        </div>
        {state.retconned ? (
          <div className={styles.beforeAfter}>
            <div className={`${styles.col} before`}>
              <span>Before</span>
              {RELATIONSHIP_INITIAL.label}
            </div>
            <span className={styles.arrow}>→</span>
            <div className={`${styles.col} after`}>
              <span>After</span>
              {RELATIONSHIP_RETCON.label}
            </div>
          </div>
        ) : null}
      </div>

      {state.retconned ? (
        <div className={`${styles.canonBlock} ${styles.twistBlock}`} data-fresh={state.retconned}>
          <h3>Canon Twist · v0.04</h3>
          <h4>Family wound</h4>
          <p>{RELATIONSHIP_RETCON.twist}</p>
        </div>
      ) : null}

      <div className={styles.canonBlock}>
        <h3>Mood</h3>
        <h4>{WORLD.mood}</h4>
        <p>Cyberpunk tragedy. Fallen royalty. Spiritual revenge.</p>
      </div>

      <div className={styles.canonBlock}>
        <h3>Next Beat</h3>
        <p>The rooftop confrontation — and now, a sister revealed.</p>
      </div>
    </aside>
  );
}

/* ---------------- Pipeline strip ---------------- */

function PipelineStrip({ lanes }: { lanes: AgentLane[] }) {
  return (
    <section className={styles.pipelineWrap}>
      <header className={styles.pipelineHeader}>
        <h3>Bodhi production pipeline</h3>
        <span>Director → World → Character → Scene → Panel → Voice → Canon</span>
      </header>
      <div className={styles.pipelineRow}>
        {lanes.map((lane) => (
          <Lane key={lane.name} lane={lane} />
        ))}
      </div>
    </section>
  );
}

function Lane({ lane }: { lane: AgentLane }) {
  const status = lane.status;
  return (
    <article className={styles.lane} data-status={status}>
      <div className={styles.laneTop}>
        <span>{lane.name} agent</span>
        <span className={styles.laneStatus} data-status={status}>
          {labelFor(status)}
        </span>
      </div>
      <div className={styles.laneName}>{nameFor(lane.name)}</div>
      <div className={styles.laneOutput}>{lane.output ?? statusCopy(status, lane.name)}</div>
      <span className={styles.laneSpinner} aria-hidden />
    </article>
  );
}

function labelFor(s: AgentStatus) {
  switch (s) {
    case 'idle':
      return 'idle';
    case 'queued':
      return 'queued';
    case 'running':
      return 'running';
    case 'completed':
      return 'done';
    case 'rewriting':
      return 'rewriting';
  }
}

function nameFor(n: AgentName): string {
  switch (n) {
    case 'Director':
      return 'Director';
    case 'World':
      return 'World';
    case 'Character':
      return 'Character';
    case 'Scene':
      return 'Scene';
    case 'Panel':
      return 'Panel';
    case 'Voice':
      return 'Voice';
    case 'Canon':
      return 'Canon';
  }
}

function statusCopy(s: AgentStatus, name: AgentName): string {
  if (s === 'idle') return `${nameFor(name)} agent standing by.`;
  if (s === 'running') return `Working…`;
  if (s === 'rewriting') return `Honoring the new canon…`;
  if (s === 'completed') return 'Standing down.';
  return '';
}

/* ---------------- Trailer overlay ---------------- */

function TrailerOverlay({
  state,
  progress,
  retconned,
  onClose
}: {
  state: 'rendering' | 'playing';
  progress: number;
  retconned: boolean;
  onClose: () => void;
}) {
  return (
    <div className={styles.trailerOverlay} role="dialog" aria-modal="true" aria-label="Seedance 2.0 trailer">
      <div className={styles.trailerCard}>
        <div className={styles.trailerTitle}>
          <div>
            <h2>Seedance 2.0 · Episode Zero trailer</h2>
            <p>{retconned ? 'Cut with the sister twist baked into canon.' : 'First take.'}</p>
          </div>
          <span className={styles.hint}>720p · 6s · 16:9</span>
        </div>
        {state === 'rendering' ? (
          <div className={styles.trailerFrame}>
            <div className={styles.trailerStatus}>
              <span
                style={{
                  fontSize: 11,
                  letterSpacing: '0.32em',
                  textTransform: 'uppercase',
                  color: 'var(--coral-soft, #ff8b6b)'
                }}
              >
                Seedance 2.0 rendering
              </span>
              <h3>Composing motion onto Episode Zero…</h3>
              <div
                style={{
                  width: 320,
                  height: 8,
                  background: 'rgba(255,255,255,0.08)',
                  borderRadius: 4,
                  overflow: 'hidden'
                }}
              >
                <div
                  style={{
                    height: '100%',
                    width: `${progress}%`,
                    background: 'linear-gradient(90deg, #ff5042, #ffc35a, #3ed8ff)',
                    transition: 'width 220ms linear'
                  }}
                />
              </div>
              <span className={styles.hint}>
                {progress}% · queueing keyframes from /demo/{1 + Math.floor((progress / 100) * 5)}.png
              </span>
            </div>
          </div>
        ) : (
          <TrailerCinematic retconned={retconned} />
        )}
        <div className={styles.trailerProgress}>
          <i style={{ ['--progress' as string]: `${state === 'playing' ? 100 : progress}%` } as React.CSSProperties} />
        </div>
        <div className={styles.trailerActions}>
          <button className={styles.btn} type="button" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
