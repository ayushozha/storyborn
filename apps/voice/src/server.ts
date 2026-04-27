import type { ClientEvent } from '@storyborn/shared';
import { createServer, type Server as HttpServer } from 'node:http';
import { WebSocketServer } from 'ws';
import { TextDirector } from './agents/director.js';
import { DIRECTOR_SYSTEM } from './agents/instructions.js';
import { CanonStore } from './canon/store.js';
import { buildAppConfig, type AppConfig } from './config.js';
import type { AppEnv } from './env.js';
import { newSessionId } from './ids.js';
import { logger } from './logger.js';
import { RunDatabase } from './persistence/run-database.js';
import type { ToolContext } from './tools/runtime.js';
import { ALL_TOOLS } from './tools/registry.js';
import { generateVideoMomentTool } from './tools/video.js';
import { createVoiceLane, type VoiceLane } from './voice/session.js';
import { ClientChannel } from './ws/channel.js';
import {
  evtCanonUpdated,
  evtCharactersUpdated,
  evtError,
  evtPanelUpdated,
  evtSceneUpdated,
  evtSessionReady,
  evtVoiceState,
  evtWorldUpdated
} from './ws/events.js';

interface SessionState {
  channel: ClientChannel;
  ctx: ToolContext;
  director: TextDirector;
  voiceLane?: VoiceLane;
}

export class VoiceServer {
  private http?: HttpServer;
  private wss?: WebSocketServer;
  private readonly sessions = new Map<string, SessionState>();
  private readonly canon: CanonStore;
  private readonly cfg: AppConfig;
  private readonly runDb: RunDatabase;

  constructor(env: AppEnv) {
    this.cfg = buildAppConfig(env);
    this.canon = new CanonStore(env.canonStorePath);
    this.runDb = new RunDatabase(env.databasePath);
  }

  async start(): Promise<{ port: number }> {
    await this.canon.load();

    this.http = createServer((req, res) => {
      if (req.url === '/health') {
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ ok: true, ...this.cfg.env.snapshot() }));
        return;
      }
      if (req.url === '/runs') {
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify({ runs: this.runDb.listRuns() }));
        return;
      }
      const runMatch = req.url?.match(/^\/runs\/([^/?#]+)/);
      if (runMatch) {
        const run = this.runDb.getRun(decodeURIComponent(runMatch[1]));
        if (!run) {
          res.writeHead(404, { 'content-type': 'application/json' });
          res.end(JSON.stringify({ error: 'run_not_found' }));
          return;
        }
        res.writeHead(200, { 'content-type': 'application/json' });
        res.end(JSON.stringify(run));
        return;
      }
      res.writeHead(404).end();
    });

    this.wss = new WebSocketServer({ server: this.http });
    this.wss.on('connection', (socket) => this.handleConnection(socket));

    await new Promise<void>((resolve, reject) => {
      this.http!.once('error', reject);
      this.http!.listen(this.cfg.env.port, () => {
        this.http!.off('error', reject);
        resolve();
      });
    });

    logger.info(this.cfg.env.snapshot(), 'voice server listening');
    return { port: this.cfg.env.port };
  }

  async stop(): Promise<void> {
    await Promise.all(
      [...this.sessions.values()].map(async (s) => {
        try {
          await s.voiceLane?.stop();
        } catch {
          /* noop */
        }
        s.channel.close('server-shutdown');
      })
    );
    this.sessions.clear();

    await new Promise<void>((resolve) => this.wss?.close(() => resolve()));
    await new Promise<void>((resolve) => this.http?.close(() => resolve()));
    await this.canon.save();
    this.runDb.close();
    logger.info('voice server stopped');
  }

  private handleConnection(socket: import('ws').WebSocket): void {
    const sessionId = newSessionId();
    const channel = new ClientChannel(
      sessionId,
      socket,
      (msg) => this.handleClientEvent(sessionId, msg),
      () => {
        const state = this.sessions.get(sessionId);
        this.runDb.closeSession(sessionId, 'closed', this.canon.snapshot());
        this.sessions.delete(sessionId);
        if (state?.voiceLane) {
          void state.voiceLane.stop().catch(() => undefined);
        }
      },
      (event) => this.runDb.recordServerEvent(sessionId, event)
    );

    const ctx: ToolContext = {
      sessionId,
      llm: this.cfg.llm,
      image: this.cfg.image,
      imageEdit: this.cfg.imageEdit,
      video: this.cfg.video,
      canon: this.canon,
      emit: (event) => channel.send(event)
    };
    const director = new TextDirector(this.cfg.llm, ctx);

    this.sessions.set(sessionId, { channel, ctx, director });
    this.runDb.createSession(sessionId, this.canon.snapshot());

    channel.send(
      evtSessionReady(sessionId, {
        audioInput: this.cfg.env.voice.transport === 'gemini-live',
        textInput: true,
        imageUpload: true,
        exportCard: true
      })
    );
    this.sendCanonSnapshot(channel);
    logger.info({ sessionId }, 'session opened');
  }

  private sendCanonSnapshot(channel: ClientChannel): void {
    const snapshot = this.canon.snapshot();
    if (snapshot.world) channel.send(evtWorldUpdated(snapshot.world));
    if (snapshot.characters.length) channel.send(evtCharactersUpdated(snapshot.characters));
    if (snapshot.scene) channel.send(evtSceneUpdated(snapshot.scene));
    for (const panel of snapshot.panels) channel.send(evtPanelUpdated(panel));
    for (const event of snapshot.events) channel.send(evtCanonUpdated(event));
  }

  private async handleClientEvent(sessionId: string, event: ClientEvent): Promise<void> {
    const state = this.sessions.get(sessionId);
    if (!state) return;
    const { channel, ctx, director } = state;
    this.runDb.recordClientEvent(sessionId, event);

    switch (event.type) {
      case 'session.start': {
        if (event.payload.audio && this.cfg.env.voice.transport === 'gemini-live') {
          try {
            const lane = await createVoiceLane({
              ctx,
              googleApiKey: this.cfg.env.secrets.googleApiKey!,
              port: this.cfg.env.port + 1,
              systemInstructions: DIRECTOR_SYSTEM
            });
            await lane.start();
            state.voiceLane = lane;
          } catch (err) {
            const message = err instanceof Error ? err.message : String(err);
            logger.error({ err: message }, 'voice lane failed to start');
            channel.send(
              evtError('voice_unavailable', `Voice lane unavailable: ${message}`, true)
            );
            channel.send(evtVoiceState('error', message.slice(0, 120)));
          }
        }
        return;
      }

      case 'session.stop': {
        if (state.voiceLane) {
          await state.voiceLane.stop();
          state.voiceLane = undefined;
        }
        return;
      }

      case 'story.direction': {
        await director.handleTurn({ userText: event.payload.text });
        return;
      }

      case 'panel.regenerate': {
        // Director normally calls regenerate_panels itself, but let the UI
        // request a manual regenerate by panel ID directly.
        const tool = ALL_TOOLS.find((t) => t.name === 'regenerate_panels');
        if (!tool) return;
        await tool
          .execute(
            { panelIds: [event.payload.panelId], canonDiff: event.payload.reason },
            ctx
          )
          .catch((err) =>
            channel.send(
              evtError('panels_regenerate_failed', (err as Error).message, true)
            )
          );
        return;
      }

      case 'asset.uploaded': {
        // Surface to the look_at_scene tool by appending to the transcript.
        await director.handleTurn({
          userText: `[asset uploaded ${event.payload.assetId} ${event.payload.mimeType}] ${event.payload.url}`
        });
        return;
      }

      case 'export.request': {
        if (event.payload.format === 'trailer') {
          await generateVideoMomentTool.execute(
            { duration: '6', aspectRatio: '16:9', resolution: '720p' },
            ctx
          );
          return;
        }
        const snapshot = this.canon.snapshot();
        channel.send({
          type: 'export.ready',
          payload: {
            artifactId: `episode_${Date.now().toString(36)}`,
            json: snapshot,
            createdAt: new Date().toISOString()
          }
        });
        return;
      }

      case 'voice.audio.chunk':
      case 'voice.audio.end':
      case 'ui.response':
        // These are consumed by the Bodhi voice lane (when active) — no-op
        // from the text path. The Bodhi lane owns its own socket on +1 port.
        return;
    }
  }
}
