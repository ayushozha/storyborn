'use client';

import {
  Activity,
  AlertCircle,
  ArrowDownToLine,
  AudioLines,
  CircleStop,
  Clapperboard,
  Download,
  FileImage,
  Film,
  Link2,
  Loader2,
  Mic,
  MicOff,
  PanelTop,
  Radio,
  RefreshCw,
  Send,
  ShieldCheck,
  Sparkles,
  Upload,
  Wifi,
  WifiOff
} from 'lucide-react';
import type { ClientEvent, StoryPanel, VoiceState } from '@storyborn/shared';
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { startMicrophoneStreaming, type ActiveAudioStream } from '@/lib/audio';
import { buildEpisodeExport, downloadJson, hasExportableEpisode } from '@/lib/export';
import { initialStudioState, studioReducer, type StudioState, type UploadAsset } from '@/lib/studio-state';
import { createStorybornClient, type StorybornClient } from '@/lib/ws-client';

const VOICE_WS_URL = process.env.NEXT_PUBLIC_VOICE_WS_URL || 'ws://127.0.0.1:9900';
const SPATIALREAL_EMBED_URL = process.env.NEXT_PUBLIC_SPATIALREAL_EMBED_URL;
const SPATIALREAL_APP_ID = process.env.NEXT_PUBLIC_SPATIALREAL_APP_ID;
const SPATIALREAL_AVATAR_ID = process.env.NEXT_PUBLIC_SPATIALREAL_AVATAR_ID;

export function StudioApp() {
  const [state, dispatch] = useReducer(studioReducer, {
    ...initialStudioState,
    connection: VOICE_WS_URL ? 'disconnected' : 'unconfigured'
  });
  const clientRef = useRef<StorybornClient | null>(null);
  const audioRef = useRef<ActiveAudioStream | null>(null);
  const [direction, setDirection] = useState('');
  const [audioActive, setAudioActive] = useState(false);
  const [audioMuted, setAudioMuted] = useState(false);
  const [selectedPanelId, setSelectedPanelId] = useState<string | undefined>();
  const [exportOpen, setExportOpen] = useState(false);
  const selectedPanel = useMemo(
    () => state.panels.find((panel) => panel.id === selectedPanelId) ?? state.panels[0],
    [selectedPanelId, state.panels]
  );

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
      audioRef.current?.stop();
      audioRef.current = null;
      setAudioActive(false);
      client.disconnect();
      clientRef.current = null;
    };
  }, []);

  const send = useCallback((event: ClientEvent) => clientRef.current?.send(event) ?? false, []);

  async function startAudio() {
    const client = clientRef.current;
    if (!client) {
      dispatch({ type: 'local-error', message: 'Voice client is not initialized.' });
      return;
    }
    try {
      send({ type: 'session.start', payload: { audio: true } });
      audioRef.current = await startMicrophoneStreaming(client);
      setAudioActive(true);
    } catch (error) {
      setAudioActive(false);
      dispatch({ type: 'local-error', message: error instanceof Error ? error.message : 'Microphone failed.' });
    }
  }

  function stopAudio() {
    audioRef.current?.stop();
    audioRef.current = null;
    setAudioActive(false);
    setAudioMuted(false);
    send({ type: 'session.stop', payload: { reason: 'user_stop' } });
  }

  function toggleMute() {
    const stream = audioRef.current;
    if (!stream) return;
    const next = !audioMuted;
    stream.setMuted(next);
    setAudioMuted(next);
  }

  function submitDirection(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const text = direction.trim();
    if (!text) {
      return;
    }
    if (send({ type: 'story.direction', payload: { text } })) {
      setDirection('');
    }
  }

  function requestPanelRegeneration(panel: StoryPanel) {
    send({
      type: 'panel.regenerate',
      payload: {
        panelId: panel.id,
        reason: 'user_requested'
      }
    });
  }

  function requestServerExport(format: 'card' | 'json' | 'trailer') {
    send({ type: 'export.request', payload: { format } });
  }

  function downloadCurrentJson() {
    if (!hasExportableEpisode(state)) {
      dispatch({ type: 'local-error', message: 'Export requires real world, scene, and panel events first.' });
      return;
    }
    downloadJson(`storyborn-${state.sessionId ?? 'episode'}.json`, buildEpisodeExport(state));
  }

  function openExportModal() {
    if (!hasExportableEpisode(state)) {
      dispatch({
        type: 'local-error',
        message: 'Open the export card after the world, scene, and at least one panel arrive.'
      });
      return;
    }
    setExportOpen(true);
  }

  return (
    <main className="studio">
      <header className="studio-header">
        <div>
          <div className="brand-mark" aria-hidden>
            <Sparkles size={18} />
          </div>
          <div>
            <p className="eyebrow">Storyborn live studio</p>
            <h1>Voice-first cinematic world engine</h1>
          </div>
        </div>
        <ConnectionBadge state={state} />
      </header>

      <section className="studio-grid" aria-label="Storyborn studio workspace">
        <aside className="left-rail">
          <DirectorAvatar voiceState={state.voiceState} />
          <VoiceController
            state={state}
            hasActiveAudio={audioActive}
            isMuted={audioMuted}
            onStartAudio={startAudio}
            onStopAudio={stopAudio}
            onToggleMute={toggleMute}
          />
          <Transcript transcript={state.transcript} />
        </aside>

        <section className="center-stage">
          <div className="stage-toolbar">
            <div>
              <p className="eyebrow">Panel board</p>
              <h2>{state.scene?.title ?? 'Waiting for generated scene'}</h2>
            </div>
            <div className="toolbar-actions">
              <button
                type="button"
                onClick={openExportModal}
                disabled={!hasExportableEpisode(state)}
              >
                <Clapperboard size={16} />
                Show card
              </button>
              <button
                type="button"
                onClick={() => requestServerExport('card')}
                disabled={!clientRef.current?.isConnected()}
              >
                <Sparkles size={16} />
                Server export
              </button>
              <button
                type="button"
                onClick={() => requestServerExport('trailer')}
                disabled={!clientRef.current?.isConnected() || !state.world || !state.scene}
              >
                <Film size={16} />
                Trailer
              </button>
              <button type="button" onClick={downloadCurrentJson} disabled={!hasExportableEpisode(state)}>
                <Download size={16} />
                JSON
              </button>
            </div>
          </div>

          <PanelBoard
            panels={state.panels}
            canon={state.canon}
            selectedPanelId={selectedPanel?.id}
            onSelect={setSelectedPanelId}
          />

          <form className="direction-form" onSubmit={submitDirection}>
            <label htmlFor="direction">Text direction fallback</label>
            <div>
              <textarea
                id="direction"
                value={direction}
                onChange={(event) => setDirection(event.target.value)}
                placeholder="Type a real story direction for the connected Director..."
              />
              <button type="submit" disabled={!direction.trim() || !clientRef.current?.isConnected()}>
                <Send size={18} />
                Send
              </button>
            </div>
          </form>

          <SelectedPanel panel={selectedPanel} onRegenerate={requestPanelRegeneration} />
        </section>

        <aside className="right-rail">
          <WorldAndCharacters state={state} />
          <CanonTimeline state={state} />
          <VideoJobs state={state} />
          <AgentActivityFeed state={state} />
          <VisualReferenceUpload
            onUpload={(upload) => {
              dispatch({ type: 'upload-attached', upload });
              send({
                type: 'asset.uploaded',
                payload: {
                  assetId: upload.assetId,
                  url: upload.dataUrl,
                  mimeType: upload.mimeType
                }
              });
            }}
            connected={Boolean(clientRef.current?.isConnected())}
          />
        </aside>
      </section>

      <ErrorTray state={state} onClear={() => dispatch({ type: 'clear-errors' })} />

      {exportOpen ? (
        <ExportCardModal
          state={state}
          onClose={() => setExportOpen(false)}
          onDownloadJson={downloadCurrentJson}
        />
      ) : null}
    </main>
  );
}

function ExportCardModal({
  state,
  onClose,
  onDownloadJson
}: {
  state: StudioState;
  onClose: () => void;
  onDownloadJson: () => void;
}) {
  const titleId = 'export-card-title';
  const twist = state.canon.find((e) => e.eventType === 'twist_added');
  const characters = state.characters.slice(0, 6);
  const panels = state.panels.slice(0, 4);
  return (
    <div
      className="export-modal"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={onClose}
    >
      <article className="export-card" onClick={(e) => e.stopPropagation()}>
        <header className="export-card-header">
          <div>
            <p className="eyebrow">Episode card · AI-generated</p>
            <h2 id={titleId}>{state.world?.title ?? 'Untitled episode'}</h2>
          </div>
          <button type="button" className="export-close" onClick={onClose} aria-label="Close export card">
            ×
          </button>
        </header>
        {state.world?.logline ? <p className="export-logline">{state.world.logline}</p> : null}
        <div className="export-panels">
          {panels.length === 0 ? (
            <div className="export-empty">No panels arrived from the server yet.</div>
          ) : (
            panels.map((panel) => (
              <figure key={panel.id} className={`export-panel ${panel.status}`}>
                {panel.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={panel.imageUrl} alt={panel.caption ?? `Panel ${panel.order}`} />
                ) : (
                  <div className="export-prompt">{panel.prompt ?? `Panel ${panel.order}`}</div>
                )}
                <figcaption>
                  <strong>Panel {panel.order}</strong>
                  <span>{panel.status}</span>
                </figcaption>
              </figure>
            ))
          )}
        </div>
        {characters.length ? (
          <section className="export-cast">
            <h3>Cast</h3>
            <ul>
              {characters.map((c) => (
                <li key={c.id}>
                  <strong>{c.name}</strong>
                  <span>{c.role}</span>
                  <p>{c.motivation}</p>
                </li>
              ))}
            </ul>
          </section>
        ) : null}
        {twist ? (
          <section className="export-twist">
            <h3>Canon twist · v{twist.version}</h3>
            <p>{twist.description}</p>
          </section>
        ) : null}
        <footer className="export-card-footer">
          <small>
            AI-generated. Session {state.sessionId ?? '—'}. {state.canon.length} canon event
            {state.canon.length === 1 ? '' : 's'}.
          </small>
          <button type="button" onClick={onDownloadJson}>
            <Download size={14} /> Download JSON
          </button>
        </footer>
      </article>
    </div>
  );
}

function ConnectionBadge({ state }: { state: StudioState }) {
  const connected = state.connection === 'connected';
  const Icon = connected ? Wifi : WifiOff;
  return (
    <div className={`connection ${state.connection}`}>
      <Icon size={18} />
      <div>
        <strong>{state.connection}</strong>
        <span>{state.sessionId ?? state.connectionDetail ?? VOICE_WS_URL}</span>
      </div>
    </div>
  );
}

function DirectorAvatar({ voiceState }: { voiceState: VoiceState }) {
  const configured = Boolean(SPATIALREAL_EMBED_URL || (SPATIALREAL_APP_ID && SPATIALREAL_AVATAR_ID));
  return (
    <section className="panel director-avatar" aria-label="SpatialReal Director">
      <div className={`avatar-orb ${voiceState}`} aria-hidden>
        <Radio size={44} />
      </div>
      <div>
        <p className="eyebrow">SpatialReal Director</p>
        <h2>{voiceState}</h2>
      </div>
      {SPATIALREAL_EMBED_URL ? (
        <iframe title="SpatialReal avatar" src={SPATIALREAL_EMBED_URL} allow="camera; microphone; autoplay" />
      ) : configured ? (
        <div className="integration-state">
          <ShieldCheck size={18} />
          SpatialReal credentials detected. Add the approved embed URL or SDK mount in this wrapper.
        </div>
      ) : (
        <div className="integration-state warn">
          <AlertCircle size={18} />
          Configure `NEXT_PUBLIC_SPATIALREAL_*` to mount the real avatar.
        </div>
      )}
    </section>
  );
}

function VoiceController({
  state,
  hasActiveAudio,
  isMuted,
  onStartAudio,
  onStopAudio,
  onToggleMute
}: {
  state: StudioState;
  hasActiveAudio: boolean;
  isMuted: boolean;
  onStartAudio: () => void;
  onStopAudio: () => void;
  onToggleMute: () => void;
}) {
  const connected = state.connection === 'connected';
  return (
    <section className="panel voice-controller">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Voice controller</p>
          <h2>{state.voiceState}</h2>
        </div>
        <AudioLines size={22} />
      </div>
      <div className="voice-meter" aria-hidden data-muted={isMuted}>
        {Array.from({ length: 18 }).map((_, index) => (
          <i key={index} style={{ height: `${18 + ((index * 13) % 48)}px` }} />
        ))}
      </div>
      <div className="control-row">
        <button type="button" onClick={onStartAudio} disabled={!connected || hasActiveAudio}>
          <Mic size={16} />
          Start mic
        </button>
        <button type="button" onClick={onStopAudio} disabled={!hasActiveAudio}>
          <CircleStop size={16} />
          Stop
        </button>
        <button
          type="button"
          onClick={onToggleMute}
          disabled={!hasActiveAudio}
          aria-pressed={isMuted}
          aria-label={isMuted ? 'Unmute microphone' : 'Mute microphone'}
        >
          <MicOff size={16} />
          {isMuted ? 'Unmute' : 'Mute'}
        </button>
      </div>
      <p className="helper-copy">
        Audio chunks are streamed to the connected voice server as real microphone data. No local transcript is invented.
        {hasActiveAudio
          ? isMuted
            ? ' Microphone is currently muted at the track level.'
            : ' Microphone tracks are live.'
          : ''}
      </p>
    </section>
  );
}

function Transcript({ transcript }: { transcript: StudioState['transcript'] }) {
  return (
    <section className="panel transcript">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Transcript</p>
          <h2>Live dialogue</h2>
        </div>
      </div>
      {transcript.length ? (
        <ol tabIndex={0}>
          {transcript.slice(-12).map((line) => (
            <li key={line.id} className={line.speaker}>
              <span>{line.speaker}</span>
              <p>{line.text}</p>
            </li>
          ))}
        </ol>
      ) : (
        <EmptyState icon={<Activity size={20} />} title="Waiting for transcript.delta" />
      )}
    </section>
  );
}

function PanelBoard({
  panels,
  canon,
  selectedPanelId,
  onSelect
}: {
  panels: StoryPanel[];
  canon: StudioState['canon'];
  selectedPanelId?: string;
  onSelect: (id: string) => void;
}) {
  const slots = [1, 2, 3, 4].map((order) => panels.find((panel) => panel.order === order));
  const affectedPanelIds = new Set(canon.flatMap((event) => event.affectedPanelIds));
  return (
    <div className="panel-board">
      {slots.map((panel, index) =>
        panel ? (
          <button
            type="button"
            className={`story-panel ${selectedPanelId === panel.id ? 'selected' : ''} ${affectedPanelIds.has(panel.id) ? 'affected' : ''}`}
            key={panel.id}
            onClick={() => onSelect(panel.id)}
          >
            <PanelArtwork panel={panel} />
          </button>
        ) : (
          <div className="story-panel empty" key={index}>
            <PanelTop size={30} />
            <span>Panel {index + 1}</span>
            <p>Waiting for real panel.updated event.</p>
          </div>
        )
      )}
    </div>
  );
}

function PanelArtwork({ panel }: { panel: StoryPanel }) {
  const loading = panel.status === 'queued' || panel.status === 'generating' || panel.status === 'regenerating';
  return (
    <>
      {panel.imageUrl ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={panel.imageUrl} alt={panel.caption ?? `Generated panel ${panel.order}`} />
      ) : (
        <div className="prompt-only">
          {loading ? <Loader2 className="spin" size={28} /> : <FileImage size={28} />}
          <p>{panel.prompt ?? panel.error ?? 'Panel payload received without an image URL.'}</p>
        </div>
      )}
      {panel.speechBubbles.map((bubble) => (
        <span
          className="speech-bubble"
          key={bubble.id}
          style={{ left: `${bubble.x * 100}%`, top: `${bubble.y * 100}%` }}
        >
          {bubble.text}
        </span>
      ))}
      {panel.caption ? <strong>{panel.caption}</strong> : null}
      <em>{panel.status}</em>
    </>
  );
}

function SelectedPanel({
  panel,
  onRegenerate
}: {
  panel?: StoryPanel;
  onRegenerate: (panel: StoryPanel) => void;
}) {
  return (
    <section className="panel selected-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Selected panel</p>
          <h2>{panel ? `Panel ${panel.order}` : 'No panel selected'}</h2>
        </div>
        {panel ? (
          <button type="button" onClick={() => onRegenerate(panel)}>
            <RefreshCw size={16} />
            Regenerate
          </button>
        ) : null}
      </div>
      {panel ? (
        <dl>
          <div>
            <dt>Status</dt>
            <dd>{panel.status}</dd>
          </div>
          <div>
            <dt>Mood</dt>
            <dd>{panel.mood ?? 'Not provided by server'}</dd>
          </div>
          <div>
            <dt>Provider</dt>
            <dd>{panel.provider ? `${panel.provider}${panel.modelId ? ` / ${panel.modelId}` : ''}` : 'Not provided by server'}</dd>
          </div>
          <div>
            <dt>Prompt</dt>
            <dd>{panel.prompt ?? 'Not provided by server'}</dd>
          </div>
        </dl>
      ) : (
        <EmptyState icon={<PanelTop size={20} />} title="Select a real generated panel." />
      )}
    </section>
  );
}

function WorldAndCharacters({ state }: { state: StudioState }) {
  return (
    <section className="panel world-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">World and cast</p>
          <h2>{state.world?.title ?? 'Awaiting world.updated'}</h2>
        </div>
      </div>
      {state.world ? (
        <>
          <p>{state.world.logline}</p>
          <div className="tag-row">
            {[...state.world.genre, state.world.tone].filter(Boolean).map((tag) => (
              <span key={tag}>{tag}</span>
            ))}
          </div>
        </>
      ) : (
        <EmptyState icon={<Sparkles size={20} />} title="No generated world has arrived." />
      )}
      <div className="character-list">
        {state.characters.map((character) => (
          <article key={character.id}>
            <strong>{character.name}</strong>
            <span>{character.role}</span>
            <p>{character.motivation}</p>
            {character.relationships.length ? (
              <small>{character.relationships.map((relationship) => relationship.label).join(', ')}</small>
            ) : null}
          </article>
        ))}
      </div>
    </section>
  );
}

function CanonTimeline({ state }: { state: StudioState }) {
  return (
    <section className="panel timeline">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Canon timeline</p>
          <h2>v{state.world?.canonVersion ?? state.canon[0]?.version ?? 0}</h2>
        </div>
        <Link2 size={20} />
      </div>
      {state.canon.length ? (
        <ol tabIndex={0}>
          {state.canon.map((event) => (
            <li key={event.id} className={event.eventType === 'twist_added' ? 'twist' : ''}>
              <span>v{event.version}</span>
              <strong>{event.eventType.replaceAll('_', ' ')}</strong>
              <p>{event.description}</p>
              {event.affectedPanelIds.length ? <small>Affects panels {event.affectedPanelIds.join(', ')}</small> : null}
            </li>
          ))}
        </ol>
      ) : (
        <EmptyState icon={<Link2 size={20} />} title="Waiting for canon.updated." />
      )}
    </section>
  );
}

function VideoJobs({ state }: { state: StudioState }) {
  return (
    <section className="panel video-jobs">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Seedance trailer</p>
          <h2>{state.videos[0]?.status ?? 'Not requested'}</h2>
        </div>
        <Film size={20} />
      </div>
      {state.videos.length ? (
        <ol tabIndex={0}>
          {state.videos.slice(0, 4).map((job) => (
            <li key={job.id} className={job.status}>
              <span>{job.provider}</span>
              <strong>{job.status}</strong>
              <p>{job.videoUrl ? 'Trailer video is ready.' : job.error ?? job.prompt}</p>
              {job.videoUrl ? (
                <a href={job.videoUrl} target="_blank" rel="noreferrer">
                  Open video
                </a>
              ) : null}
            </li>
          ))}
        </ol>
      ) : (
        <EmptyState icon={<Film size={20} />} title="No real video job has been submitted." />
      )}
    </section>
  );
}

function AgentActivityFeed({ state }: { state: StudioState }) {
  return (
    <section className="panel activity-feed">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Agent activity</p>
          <h2>Live tools</h2>
        </div>
      </div>
      {state.activity.length ? (
        <ol tabIndex={0}>
          {state.activity.map((event) => (
            <li key={event.id} className={event.state}>
              <span>{event.agent}</span>
              <strong>{event.state}</strong>
              <p>{event.message}</p>
            </li>
          ))}
        </ol>
      ) : (
        <EmptyState icon={<Loader2 size={20} />} title="Waiting for agent.activity." />
      )}
    </section>
  );
}

function VisualReferenceUpload({
  onUpload,
  connected
}: {
  onUpload: (upload: UploadAsset) => void;
  connected: boolean;
}) {
  const [preview, setPreview] = useState<UploadAsset | null>(null);

  async function onChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    if (!file.type.startsWith('image/')) {
      return;
    }
    const dataUrl = await fileToDataUrl(file);
    const upload = {
      assetId: crypto.randomUUID(),
      name: file.name,
      mimeType: file.type,
      dataUrl,
      attachedAt: new Date().toISOString()
    };
    setPreview(upload);
    onUpload(upload);
  }

  return (
    <section className="panel upload-panel">
      <div className="panel-heading">
        <div>
          <p className="eyebrow">Visual reference</p>
          <h2>Attach image</h2>
        </div>
        <Upload size={20} />
      </div>
      <label>
        <input type="file" accept="image/*" onChange={onChange} disabled={!connected} />
        <ArrowDownToLine size={18} />
        Choose image
      </label>
      {preview ? (
        <figure>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={preview.dataUrl} alt={preview.name} />
          <figcaption>{preview.name}</figcaption>
        </figure>
      ) : (
        <p className="helper-copy">The selected image is sent as a real data URL event to the connected server.</p>
      )}
    </section>
  );
}

function ErrorTray({ state, onClear }: { state: StudioState; onClear: () => void }) {
  if (!state.errors.length) {
    return null;
  }
  return (
    <aside className="error-tray" role="status">
      <button type="button" onClick={onClear}>
        Clear
      </button>
      {state.errors.map((error, index) => (
        <p key={`${error}-${index}`}>
          <AlertCircle size={15} />
          {error}
        </p>
      ))}
    </aside>
  );
}

function EmptyState({ icon, title }: { icon: React.ReactNode; title: string }) {
  return (
    <div className="empty-state">
      {icon}
      <p>{title}</p>
    </div>
  );
}

function fileToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener('error', () => reject(reader.error ?? new Error('Failed to read file.')));
    reader.addEventListener('load', () => resolve(String(reader.result)));
    reader.readAsDataURL(file);
  });
}
