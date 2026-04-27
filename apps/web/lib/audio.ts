'use client';

import type { StorybornClient } from './ws-client';

export type ActiveAudioStream = {
  stop: () => void;
  /** Toggle the captured stream's audio tracks. Returns the new muted state. */
  setMuted: (muted: boolean) => boolean;
  /** Whether the mic is currently muted (audio tracks disabled). */
  isMuted: () => boolean;
};

export async function startMicrophoneStreaming(client: StorybornClient): Promise<ActiveAudioStream> {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error('Microphone capture is not available in this browser.');
  }

  if (typeof MediaRecorder === 'undefined') {
    throw new Error('MediaRecorder is not available in this browser.');
  }

  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const mimeType = pickMimeType();
  const recorder = new MediaRecorder(stream, mimeType ? { mimeType } : undefined);
  let sequence = 0;

  recorder.addEventListener('dataavailable', async (event) => {
    if (!event.data.size) {
      return;
    }
    const dataBase64 = await blobToBase64(event.data);
    client.send({
      type: 'voice.audio.chunk',
      payload: {
        mimeType: event.data.type || mimeType || 'audio/webm',
        dataBase64,
        sequence
      }
    });
    sequence += 1;
  });

  recorder.start(300);

  function setMuted(muted: boolean): boolean {
    for (const track of stream.getAudioTracks()) {
      track.enabled = !muted;
    }
    return muted;
  }

  function isMuted(): boolean {
    const tracks = stream.getAudioTracks();
    if (!tracks.length) return false;
    return tracks.every((t) => !t.enabled);
  }

  return {
    stop: () => {
      if (recorder.state !== 'inactive') {
        recorder.stop();
      }
      for (const track of stream.getTracks()) {
        track.stop();
      }
      client.send({ type: 'voice.audio.end', payload: {} });
    },
    setMuted,
    isMuted
  };
}

function pickMimeType(): string | undefined {
  const candidates = ['audio/webm;codecs=opus', 'audio/webm', 'audio/mp4'];
  return candidates.find((candidate) => MediaRecorder.isTypeSupported(candidate));
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.addEventListener('error', () => reject(reader.error ?? new Error('Failed to read audio chunk.')));
    reader.addEventListener('load', () => {
      const result = String(reader.result ?? '');
      resolve(result.includes(',') ? result.split(',')[1] : result);
    });
    reader.readAsDataURL(blob);
  });
}
