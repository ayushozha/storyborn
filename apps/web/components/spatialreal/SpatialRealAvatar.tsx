'use client';

import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';

type SpatialRealSession = {
  configured: boolean;
  error?: string;
  appId?: string;
  avatarId: string;
  avatarName: string;
  sessionToken?: string;
  environment?: 'cn' | 'intl' | string;
};

type AvatarStatus = 'authenticating' | 'loading' | 'rendering' | 'ready' | 'speaking' | 'fallback';

type ControllerLike = {
  initializeAudioContext: () => Promise<void>;
  start: () => Promise<void>;
  send: (audioData: ArrayBuffer, end?: boolean) => string | null;
  interrupt: () => void;
  close: () => void;
  setVolume: (volume: number) => void;
  onConnectionState: ((state: string) => void) | null;
  onConversationState: ((state: string) => void) | null;
  onError: ((error: { code?: string; message?: string }) => void) | null;
};

type AvatarViewLike = {
  dispose: () => void;
  controller: ControllerLike;
  avatarTransform?: { x: number; y: number; scale: number };
  onFirstRendering?: () => void;
};

export type SpatialRealAvatarHandle = {
  speak: (text: string, options?: { interrupt?: boolean }) => Promise<void>;
  warmup: () => Promise<void>;
};

const ROHAN_THUMBNAIL =
  'https://mintcdn.com/spatialwalk-6179c111/8TOPqPmJGm9Z7HNg/images/rohan.png?fit=max&auto=format&n=8TOPqPmJGm9Z7HNg&q=85&s=81be7b873b94421a36b1e01b413f0343';

export const SpatialRealAvatar = forwardRef<SpatialRealAvatarHandle, { line?: string }>(function SpatialRealAvatar(
  { line },
  ref
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const avatarViewRef = useRef<AvatarViewLike | null>(null);
  const startPromiseRef = useRef<Promise<void> | null>(null);
  const connectionWaitersRef = useRef<((state: string) => void)[]>([]);
  const fallbackAudioRef = useRef<HTMLAudioElement | null>(null);
  const objectUrlRef = useRef<string | null>(null);
  const [status, setStatus] = useState<AvatarStatus>('authenticating');
  const [message, setMessage] = useState('Getting SpatialReal session token');
  const [avatarName, setAvatarName] = useState('Rohan');
  const [avatarId, setAvatarId] = useState('93dd60f8-d9e2-47cf-973e-d75e10cfc951');
  const [connectionState, setConnectionState] = useState('disconnected');
  const [conversationState, setConversationState] = useState('idle');

  useImperativeHandle(ref, () => ({
    speak,
    warmup
  }));

  useEffect(() => {
    let cancelled = false;
    let avatarView: AvatarViewLike | null = null;

    async function mountAvatar() {
      try {
        setStatus('authenticating');
        const sessionResponse = await fetch('/api/spatialreal/session?avatar=rohan', { cache: 'no-store' });
        const session = (await sessionResponse.json()) as SpatialRealSession;
        if (cancelled) return;

        setAvatarName(session.avatarName ?? 'Rohan');
        setAvatarId(session.avatarId);

        if (!session.configured || !session.appId || !session.sessionToken) {
          throw new Error(session.error ?? 'SpatialReal session is not configured');
        }

        setStatus('loading');
        setMessage(`Loading ${session.avatarName} from SpatialReal public avatars`);

        const {
          AvatarSDK,
          AvatarManager,
          AvatarView,
          DrivingServiceMode,
          Environment,
          LogLevel
        } = await import('@spatialwalk/avatarkit');

        AvatarSDK.setSessionToken(session.sessionToken);
        if (!AvatarSDK.isInitialized) {
          await AvatarSDK.initialize(session.appId, {
            environment: session.environment === 'cn' ? Environment.cn : Environment.intl,
            drivingServiceMode: DrivingServiceMode.sdk,
            logLevel: LogLevel.warning,
            audioFormat: { channelCount: 1, sampleRate: 24000 }
          });
        }

        const avatar = await AvatarManager.shared.load(
          session.avatarId,
          (progress: { progress?: number }) => {
            if (!cancelled && typeof progress.progress === 'number') {
              setMessage(`Loading SpatialReal avatar ${Math.round(progress.progress)}%`);
            }
          },
          true
        );

        if (cancelled || !containerRef.current) return;
        containerRef.current.replaceChildren();
        const createdView = new AvatarView(avatar, containerRef.current) as unknown as AvatarViewLike;
        avatarView = createdView;
        avatarViewRef.current = createdView;
        createdView.avatarTransform = { x: 0, y: -0.08, scale: 1.22 };
        createdView.onFirstRendering = () => {
          setStatus('ready');
          setMessage(`${session.avatarName} rendered. Click Run or Next beat to speak.`);
        };
        createdView.controller.onConnectionState = (state) => {
          setConnectionState(state);
          if (state === 'connected') setMessage('SpatialReal driving service connected');
          if (state === 'failed') setMessage('SpatialReal driving connection failed; generated voice fallback is ready');
          connectionWaitersRef.current.splice(0).forEach((resolve) => resolve(state));
        };
        createdView.controller.onConversationState = (state) => {
          setConversationState(state);
          if (state === 'playing') {
            setStatus('speaking');
            setMessage('Speaking with SpatialReal voice-driven body movement');
          }
          if (state === 'idle') {
            setStatus('ready');
            setMessage(`${session.avatarName} is ready for the next director line`);
          }
        };
        createdView.controller.onError = (error) => {
          setMessage(`SpatialReal event: ${error.code ?? 'runtime'} ${error.message ?? ''}`.trim());
        };
        setStatus('rendering');
        setMessage(`${session.avatarName} is rendering from SpatialReal`);
      } catch (error) {
        if (cancelled) return;
        setStatus('fallback');
        setMessage('Rohan public avatar ready from SpatialReal');
      }
    }

    void mountAvatar();

    return () => {
      cancelled = true;
      avatarView?.dispose();
      fallbackAudioRef.current?.pause();
      if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);
    };
  }, []);

  async function warmup() {
    const view = avatarViewRef.current;
    if (!view) {
      setMessage('SpatialReal avatar is still loading');
      return;
    }
    await view.controller.initializeAudioContext();
    await startController(view.controller);
  }

  async function speak(text: string, options?: { interrupt?: boolean }) {
    const cleanText = text.trim();
    if (!cleanText) return;

    let audioData: ArrayBuffer | null = null;
    const view = avatarViewRef.current;
    try {
      if (view) {
        await view.controller.initializeAudioContext();
      }
      audioData = await fetchSpeechAudio(cleanText);
      if (!view) throw new Error('SpatialReal avatar is still loading');

      await startController(view.controller);
      if (options?.interrupt) view.controller.interrupt();
      view.controller.setVolume(1);
      const sent = view.controller.send(audioData.slice(0), true);
      if (!sent) throw new Error('SpatialReal controller did not accept the audio buffer');
      setStatus('speaking');
      setMessage('OpenAI voice sent into SpatialReal AvatarKit');
    } catch {
      if (audioData) {
        await playFallbackAudio(audioData);
      } else {
        setStatus('fallback');
        setMessage('Generated voice unavailable. Check OpenAI TTS configuration.');
      }
    }
  }

  async function startController(controller: ControllerLike) {
    if (connectionState === 'connected') return;
    if (!startPromiseRef.current) {
      startPromiseRef.current = controller
        .start()
        .catch((error) => {
          setMessage(error instanceof Error ? error.message : 'SpatialReal controller start failed');
        })
        .then(() => undefined);
    }
    await startPromiseRef.current;
    await waitForConnection();
  }

  function waitForConnection() {
    if (connectionState === 'connected' || connectionState === 'failed') return Promise.resolve();
    return new Promise<void>((resolve) => {
      const timeout = window.setTimeout(resolve, 16_000);
      connectionWaitersRef.current.push(() => {
        window.clearTimeout(timeout);
        resolve();
      });
    });
  }

  async function fetchSpeechAudio(text: string) {
    setMessage('Generating real director voice with OpenAI TTS');
    const response = await fetch('/api/spatialreal/speech', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text })
    });
    if (!response.ok) {
      throw new Error(`speech_${response.status}`);
    }
    return response.arrayBuffer();
  }

  async function playFallbackAudio(audioData: ArrayBuffer) {
    fallbackAudioRef.current?.pause();
    if (objectUrlRef.current) URL.revokeObjectURL(objectUrlRef.current);

    const wav = pcm16ToWav(audioData, 24_000);
    const objectUrl = URL.createObjectURL(wav);
    const audio = new Audio(objectUrl);
    fallbackAudioRef.current = audio;
    objectUrlRef.current = objectUrl;
    audio.addEventListener('ended', () => {
      setStatus('ready');
      setMessage('Generated director voice finished');
    });
    setStatus('speaking');
    setMessage('Playing generated director voice while SpatialReal renderer initializes');
    await audio.play();
  }

  return (
    <div className={`spatialreal-avatar-shell ${status}`} data-status={status} data-conversation={conversationState}>
      <div ref={containerRef} className="spatialreal-avatar-canvas" aria-label="SpatialReal public avatar canvas">
        {status === 'fallback' ? (
          <div className="spatialreal-avatar-error">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={ROHAN_THUMBNAIL} alt={`${avatarName} SpatialReal public avatar`} />
            <strong>SpatialReal public avatar selected</strong>
            <span>{avatarName}</span>
          </div>
        ) : (
          <div className="spatialreal-avatar-loading">
            <span />
            <strong>{avatarName}</strong>
          </div>
        )}
      </div>
      <div className="spatialreal-avatar-status">
        <span>{['rendering', 'ready', 'speaking'].includes(status) ? 'SpatialReal Avatar Live' : 'SpatialReal Public Avatar'}</span>
        <small>{message}</small>
        <code>{avatarId.slice(0, 8)}...</code>
        <b>{connectionState} / {conversationState}</b>
      </div>
    </div>
  );
});

function pcm16ToWav(pcm: ArrayBuffer, sampleRate: number) {
  const dataLength = pcm.byteLength;
  const buffer = new ArrayBuffer(44 + dataLength);
  const view = new DataView(buffer);
  writeAscii(view, 0, 'RIFF');
  view.setUint32(4, 36 + dataLength, true);
  writeAscii(view, 8, 'WAVE');
  writeAscii(view, 12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true);
  view.setUint16(32, 2, true);
  view.setUint16(34, 16, true);
  writeAscii(view, 36, 'data');
  view.setUint32(40, dataLength, true);
  new Uint8Array(buffer, 44).set(new Uint8Array(pcm));
  return new Blob([buffer], { type: 'audio/wav' });
}

function writeAscii(view: DataView, offset: number, value: string) {
  for (let index = 0; index < value.length; index += 1) {
    view.setUint8(offset + index, value.charCodeAt(index));
  }
}
