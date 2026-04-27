import {
  clientEventSchema,
  type ClientEvent,
  type ServerEvent
} from '@storyborn/shared';
import type { WebSocket } from 'ws';
import { logger } from '../logger.js';

/**
 * Per-WebSocket session wrapper. Translates raw socket frames into
 * validated ClientEvents and serialises ServerEvents on the way out.
 */
export class ClientChannel {
  private closed = false;

  constructor(
    public readonly sessionId: string,
    private readonly socket: WebSocket,
    private readonly onMessage: (msg: ClientEvent) => void | Promise<void>,
    private readonly onClose: () => void,
    private readonly onSend?: (event: ServerEvent) => void
  ) {
    socket.on('message', (raw) => this.handleRaw(raw.toString()));
    socket.on('close', () => this.handleClose('peer'));
    socket.on('error', (err) => {
      logger.warn({ sessionId, err: err.message }, 'ws error');
      this.handleClose('error');
    });
  }

  send(event: ServerEvent): void {
    try {
      this.onSend?.(event);
    } catch (err) {
      logger.error(
        { sessionId: this.sessionId, type: event.type, err: (err as Error).message },
        'ws event persistence failed'
      );
    }
    if (this.closed) return;
    try {
      this.socket.send(JSON.stringify(event));
    } catch (err) {
      logger.error(
        { sessionId: this.sessionId, type: event.type, err: (err as Error).message },
        'ws send failed'
      );
    }
  }

  close(reason = 'server-close') {
    if (this.closed) return;
    try {
      this.socket.close(1000, reason);
    } catch {
      /* noop */
    }
    this.handleClose(reason);
  }

  private handleClose(reason: string) {
    if (this.closed) return;
    this.closed = true;
    logger.info({ sessionId: this.sessionId, reason }, 'channel closed');
    try {
      this.onClose();
    } catch (err) {
      logger.error({ err: (err as Error).message }, 'onClose handler threw');
    }
  }

  private async handleRaw(raw: string) {
    if (this.closed) return;
    let parsed: unknown;
    try {
      parsed = JSON.parse(raw);
    } catch (err) {
      logger.warn({ sessionId: this.sessionId }, 'invalid JSON from client');
      this.send({
        type: 'error',
        payload: { code: 'invalid_json', message: 'Message was not valid JSON', recoverable: true }
      });
      return;
    }
    const result = clientEventSchema.safeParse(parsed);
    if (!result.success) {
      logger.warn(
        {
          sessionId: this.sessionId,
          issues: result.error.issues.slice(0, 5).map((i) => ({
            path: i.path.join('.'),
            message: i.message
          }))
        },
        'client event failed validation'
      );
      this.send({
        type: 'error',
        payload: {
          code: 'invalid_event',
          message: 'Client event did not match contract',
          recoverable: true
        }
      });
      return;
    }
    try {
      await this.onMessage(result.data);
    } catch (err) {
      logger.error({ err: (err as Error).message }, 'channel message handler failed');
      this.send({
        type: 'error',
        payload: {
          code: 'handler_failed',
          message: (err as Error).message,
          recoverable: true
        }
      });
    }
  }
}
