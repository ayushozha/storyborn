'use client';

import { clientEventSchema, parseServerEvent, type ClientEvent, type ServerEvent } from '@storyborn/shared';

export type StorybornClientStatus = 'connecting' | 'connected' | 'disconnected' | 'reconnecting' | 'error';

export type StorybornClientOptions = {
  url: string;
  onEvent: (event: ServerEvent) => void;
  onStatus: (status: StorybornClientStatus, detail?: string) => void;
  onError: (message: string) => void;
};

export type StorybornClient = {
  connect: () => void;
  disconnect: () => void;
  send: (event: ClientEvent) => boolean;
  isConnected: () => boolean;
};

export function createStorybornClient(options: StorybornClientOptions): StorybornClient {
  let socket: WebSocket | null = null;
  let manuallyClosed = false;
  let reconnectAttempts = 0;
  let reconnectTimer: ReturnType<typeof setTimeout> | null = null;

  function connect() {
    if (socket && (socket.readyState === WebSocket.CONNECTING || socket.readyState === WebSocket.OPEN)) {
      return;
    }

    manuallyClosed = false;
    options.onStatus(reconnectAttempts > 0 ? 'reconnecting' : 'connecting');

    try {
      socket = new WebSocket(options.url);
    } catch (error) {
      options.onStatus('error', error instanceof Error ? error.message : 'WebSocket construction failed.');
      return;
    }

    socket.addEventListener('open', () => {
      reconnectAttempts = 0;
      options.onStatus('connected');
    });

    socket.addEventListener('message', (message) => {
      try {
        const raw = JSON.parse(String(message.data));
        const event = parseServerEvent(raw);
        options.onEvent(event);
      } catch (error) {
        options.onError(error instanceof Error ? error.message : 'Received invalid server event.');
      }
    });

    socket.addEventListener('error', () => {
      options.onStatus('error', 'WebSocket transport error.');
    });

    socket.addEventListener('close', () => {
      socket = null;
      if (manuallyClosed) {
        options.onStatus('disconnected');
        return;
      }

      reconnectAttempts += 1;
      const delay = Math.min(1000 * 2 ** Math.min(reconnectAttempts, 5), 15000);
      options.onStatus('reconnecting', `Retrying in ${Math.round(delay / 1000)}s.`);
      reconnectTimer = setTimeout(connect, delay);
    });
  }

  function disconnect() {
    manuallyClosed = true;
    if (reconnectTimer) {
      clearTimeout(reconnectTimer);
      reconnectTimer = null;
    }
    socket?.close(1000, 'Client closed connection');
    socket = null;
    options.onStatus('disconnected');
  }

  function send(event: ClientEvent): boolean {
    const validated = clientEventSchema.safeParse(event);
    if (!validated.success) {
      options.onError(validated.error.message);
      return false;
    }

    if (!socket || socket.readyState !== WebSocket.OPEN) {
      options.onError('The Storyborn voice server is not connected.');
      return false;
    }

    socket.send(JSON.stringify(validated.data));
    return true;
  }

  return {
    connect,
    disconnect,
    send,
    isConnected: () => socket?.readyState === WebSocket.OPEN
  };
}
