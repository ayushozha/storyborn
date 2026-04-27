import type {
  CanonEvent,
  ClientEvent,
  ServerEvent,
  StoryCharacter,
  StoryPanel,
  StoryScene,
  StoryWorld,
  VideoJob
} from '@storyborn/shared';
import { mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { DatabaseSync } from 'node:sqlite';
import type { CanonSnapshot } from '../canon/store.js';
import { logger } from '../logger.js';

type Direction = 'client' | 'server';

export interface RunSummary {
  sessionId: string;
  createdAt: string;
  updatedAt: string;
  closedAt?: string;
  status: string;
  worldTitle?: string;
  worldLogline?: string;
  characterCount: number;
  panelCount: number;
  videoCount: number;
  eventCount: number;
}

export class RunDatabase {
  private readonly db: DatabaseSync;

  constructor(private readonly dbPath: string) {
    mkdirSync(dirname(dbPath), { recursive: true });
    this.db = new DatabaseSync(dbPath);
    this.db.exec('PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;');
    this.migrate();
    logger.info({ path: dbPath }, 'run database ready');
  }

  close() {
    this.db.close();
  }

  createSession(sessionId: string, snapshot: CanonSnapshot) {
    const now = new Date().toISOString();
    this.db
      .prepare(
        `INSERT INTO sessions (id, created_at, updated_at, status, snapshot_json)
         VALUES (?, ?, ?, 'open', ?)
         ON CONFLICT(id) DO UPDATE SET updated_at=excluded.updated_at, status='open'`
      )
      .run(sessionId, now, now, json(snapshot));
    this.saveSnapshot(sessionId, snapshot);
  }

  closeSession(sessionId: string, status: string, snapshot: CanonSnapshot) {
    this.saveSnapshot(sessionId, snapshot);
    const now = new Date().toISOString();
    this.db
      .prepare(
        `UPDATE sessions
         SET updated_at = ?, closed_at = ?, status = ?, snapshot_json = ?
         WHERE id = ?`
      )
      .run(now, now, status, json(snapshot), sessionId);
  }

  recordClientEvent(sessionId: string, event: ClientEvent) {
    this.recordEvent(sessionId, 'client', event.type, event);
  }

  recordServerEvent(sessionId: string, event: ServerEvent) {
    this.recordEvent(sessionId, 'server', event.type, event);
    switch (event.type) {
      case 'world.updated':
        this.upsertWorld(sessionId, event.payload);
        break;
      case 'characters.updated':
        this.upsertCharacters(sessionId, event.payload);
        break;
      case 'scene.updated':
        this.upsertScene(sessionId, event.payload);
        break;
      case 'panel.updated':
        this.upsertPanel(sessionId, event.payload);
        break;
      case 'video.updated':
        this.upsertVideo(sessionId, event.payload);
        break;
      case 'canon.updated':
        this.upsertCanonEvent(sessionId, event.payload);
        break;
      case 'export.ready':
        this.upsertExport(sessionId, event.payload.artifactId, event.payload);
        break;
    }
  }

  saveSnapshot(sessionId: string, snapshot: CanonSnapshot) {
    const now = new Date().toISOString();
    this.db
      .prepare(`UPDATE sessions SET updated_at = ?, snapshot_json = ? WHERE id = ?`)
      .run(now, json(snapshot), sessionId);
    if (snapshot.world) this.upsertWorld(sessionId, snapshot.world);
    if (snapshot.characters.length) this.upsertCharacters(sessionId, snapshot.characters);
    if (snapshot.scene) this.upsertScene(sessionId, snapshot.scene);
    for (const panel of snapshot.panels) this.upsertPanel(sessionId, panel);
    for (const event of snapshot.events) this.upsertCanonEvent(sessionId, event);
  }

  listRuns(limit = 50): RunSummary[] {
    return this.db
      .prepare(
        `SELECT
           s.id AS sessionId,
           s.created_at AS createdAt,
           s.updated_at AS updatedAt,
           s.closed_at AS closedAt,
           s.status AS status,
           w.title AS worldTitle,
           w.logline AS worldLogline,
           (SELECT COUNT(*) FROM characters c WHERE c.session_id = s.id) AS characterCount,
           (SELECT COUNT(*) FROM panels p WHERE p.session_id = s.id) AS panelCount,
           (SELECT COUNT(*) FROM videos v WHERE v.session_id = s.id) AS videoCount,
           (SELECT COUNT(*) FROM event_log e WHERE e.session_id = s.id) AS eventCount
         FROM sessions s
         LEFT JOIN worlds w ON w.session_id = s.id
         ORDER BY s.created_at DESC
         LIMIT ?`
      )
      .all(limit) as unknown as RunSummary[];
  }

  getRun(sessionId: string) {
    const session = this.db.prepare(`SELECT * FROM sessions WHERE id = ?`).get(sessionId);
    if (!session) return null;
    return {
      session,
      world: this.db.prepare(`SELECT * FROM worlds WHERE session_id = ?`).get(sessionId) ?? null,
      characters: this.db.prepare(`SELECT * FROM characters WHERE session_id = ? ORDER BY name`).all(sessionId),
      scene: this.db.prepare(`SELECT * FROM scenes WHERE session_id = ?`).get(sessionId) ?? null,
      panels: this.db.prepare(`SELECT * FROM panels WHERE session_id = ? ORDER BY panel_order`).all(sessionId),
      videos: this.db.prepare(`SELECT * FROM videos WHERE session_id = ? ORDER BY created_at DESC`).all(sessionId),
      canon: this.db.prepare(`SELECT * FROM canon_events WHERE session_id = ? ORDER BY version`).all(sessionId),
      events: this.db.prepare(`SELECT * FROM event_log WHERE session_id = ? ORDER BY id`).all(sessionId)
    };
  }

  private migrate() {
    this.db.exec(`
      CREATE TABLE IF NOT EXISTS sessions (
        id TEXT PRIMARY KEY,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        closed_at TEXT,
        status TEXT NOT NULL,
        snapshot_json TEXT NOT NULL DEFAULT '{}'
      );

      CREATE TABLE IF NOT EXISTS event_log (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        session_id TEXT NOT NULL,
        created_at TEXT NOT NULL,
        direction TEXT NOT NULL CHECK(direction IN ('client', 'server')),
        type TEXT NOT NULL,
        payload_json TEXT NOT NULL,
        FOREIGN KEY(session_id) REFERENCES sessions(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS worlds (
        session_id TEXT PRIMARY KEY,
        world_id TEXT NOT NULL,
        title TEXT NOT NULL,
        logline TEXT NOT NULL,
        canon_version INTEGER NOT NULL,
        payload_json TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY(session_id) REFERENCES sessions(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS characters (
        session_id TEXT NOT NULL,
        character_id TEXT NOT NULL,
        name TEXT NOT NULL,
        role TEXT NOT NULL,
        payload_json TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        PRIMARY KEY(session_id, character_id),
        FOREIGN KEY(session_id) REFERENCES sessions(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS scenes (
        session_id TEXT PRIMARY KEY,
        scene_id TEXT NOT NULL,
        title TEXT NOT NULL,
        summary TEXT NOT NULL,
        payload_json TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        FOREIGN KEY(session_id) REFERENCES sessions(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS panels (
        session_id TEXT NOT NULL,
        panel_id TEXT NOT NULL,
        panel_order INTEGER NOT NULL,
        status TEXT NOT NULL,
        provider TEXT,
        model_id TEXT,
        has_image INTEGER NOT NULL,
        payload_json TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        PRIMARY KEY(session_id, panel_id),
        FOREIGN KEY(session_id) REFERENCES sessions(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS canon_events (
        session_id TEXT NOT NULL,
        canon_event_id TEXT NOT NULL,
        version INTEGER NOT NULL,
        event_type TEXT NOT NULL,
        description TEXT NOT NULL,
        payload_json TEXT NOT NULL,
        created_at TEXT NOT NULL,
        PRIMARY KEY(session_id, canon_event_id),
        FOREIGN KEY(session_id) REFERENCES sessions(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS videos (
        session_id TEXT NOT NULL,
        video_id TEXT NOT NULL,
        status TEXT NOT NULL,
        provider TEXT NOT NULL,
        model TEXT NOT NULL,
        has_video INTEGER NOT NULL,
        payload_json TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL,
        PRIMARY KEY(session_id, video_id),
        FOREIGN KEY(session_id) REFERENCES sessions(id) ON DELETE CASCADE
      );

      CREATE TABLE IF NOT EXISTS exports (
        session_id TEXT NOT NULL,
        artifact_id TEXT NOT NULL,
        payload_json TEXT NOT NULL,
        created_at TEXT NOT NULL,
        PRIMARY KEY(session_id, artifact_id),
        FOREIGN KEY(session_id) REFERENCES sessions(id) ON DELETE CASCADE
      );
    `);
  }

  private recordEvent(sessionId: string, direction: Direction, type: string, event: unknown) {
    const now = new Date().toISOString();
    this.db
      .prepare(
        `INSERT INTO event_log (session_id, created_at, direction, type, payload_json)
         VALUES (?, ?, ?, ?, ?)`
      )
      .run(sessionId, now, direction, type, json(event));
    this.db.prepare(`UPDATE sessions SET updated_at = ? WHERE id = ?`).run(now, sessionId);
  }

  private upsertWorld(sessionId: string, world: StoryWorld) {
    this.db
      .prepare(
        `INSERT INTO worlds (session_id, world_id, title, logline, canon_version, payload_json, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(session_id) DO UPDATE SET
           world_id=excluded.world_id,
           title=excluded.title,
           logline=excluded.logline,
           canon_version=excluded.canon_version,
           payload_json=excluded.payload_json,
           updated_at=excluded.updated_at`
      )
      .run(
        sessionId,
        world.id,
        world.title,
        world.logline,
        world.canonVersion,
        json(world),
        new Date().toISOString()
      );
  }

  private upsertCharacters(sessionId: string, characters: StoryCharacter[]) {
    const stmt = this.db.prepare(
      `INSERT INTO characters (session_id, character_id, name, role, payload_json, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT(session_id, character_id) DO UPDATE SET
         name=excluded.name,
         role=excluded.role,
         payload_json=excluded.payload_json,
         updated_at=excluded.updated_at`
    );
    const now = new Date().toISOString();
    for (const character of characters) {
      stmt.run(sessionId, character.id, character.name, character.role, json(character), now);
    }
  }

  private upsertScene(sessionId: string, scene: StoryScene) {
    this.db
      .prepare(
        `INSERT INTO scenes (session_id, scene_id, title, summary, payload_json, updated_at)
         VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT(session_id) DO UPDATE SET
           scene_id=excluded.scene_id,
           title=excluded.title,
           summary=excluded.summary,
           payload_json=excluded.payload_json,
           updated_at=excluded.updated_at`
      )
      .run(sessionId, scene.id, scene.title, scene.summary, json(scene), new Date().toISOString());
  }

  private upsertPanel(sessionId: string, panel: StoryPanel) {
    this.db
      .prepare(
        `INSERT INTO panels
           (session_id, panel_id, panel_order, status, provider, model_id, has_image, payload_json, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(session_id, panel_id) DO UPDATE SET
           panel_order=excluded.panel_order,
           status=excluded.status,
           provider=excluded.provider,
           model_id=excluded.model_id,
           has_image=excluded.has_image,
           payload_json=excluded.payload_json,
           updated_at=excluded.updated_at`
      )
      .run(
        sessionId,
        panel.id,
        panel.order,
        panel.status,
        panel.provider ?? null,
        panel.modelId ?? null,
        panel.imageUrl ? 1 : 0,
        json(panel),
        new Date().toISOString()
      );
  }

  private upsertVideo(sessionId: string, video: VideoJob) {
    this.db
      .prepare(
        `INSERT INTO videos
           (session_id, video_id, status, provider, model, has_video, payload_json, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(session_id, video_id) DO UPDATE SET
           status=excluded.status,
           provider=excluded.provider,
           model=excluded.model,
           has_video=excluded.has_video,
           payload_json=excluded.payload_json,
           updated_at=excluded.updated_at`
      )
      .run(
        sessionId,
        video.id,
        video.status,
        video.provider,
        video.model,
        video.videoUrl ? 1 : 0,
        json(video),
        video.createdAt,
        video.updatedAt
      );
  }

  private upsertCanonEvent(sessionId: string, event: CanonEvent) {
    this.db
      .prepare(
        `INSERT INTO canon_events
           (session_id, canon_event_id, version, event_type, description, payload_json, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)
         ON CONFLICT(session_id, canon_event_id) DO UPDATE SET
           version=excluded.version,
           event_type=excluded.event_type,
           description=excluded.description,
           payload_json=excluded.payload_json`
      )
      .run(
        sessionId,
        event.id,
        event.version,
        event.eventType,
        event.description,
        json(event),
        event.timestamp
      );
  }

  private upsertExport(sessionId: string, artifactId: string, payload: unknown) {
    this.db
      .prepare(
        `INSERT INTO exports (session_id, artifact_id, payload_json, created_at)
         VALUES (?, ?, ?, ?)
         ON CONFLICT(session_id, artifact_id) DO UPDATE SET payload_json=excluded.payload_json`
      )
      .run(sessionId, artifactId, json(payload), new Date().toISOString());
  }
}

function json(value: unknown): string {
  return JSON.stringify(value);
}
