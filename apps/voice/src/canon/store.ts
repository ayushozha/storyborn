import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import {
  canonEventSchema,
  storyCharacterSchema,
  storyPanelSchema,
  storySceneSchema,
  storyWorldSchema,
  type CanonEvent,
  type CanonEventType,
  type StoryCharacter,
  type StoryPanel,
  type StoryScene,
  type StoryWorld
} from '@storyborn/shared';
import { z } from 'zod';
import { newCanonEventId } from '../ids.js';
import { logger } from '../logger.js';

/* =========================================================
   In-memory canon store with optional JSON persistence.
   Tracks the current world, full character cast, current
   scene + panels, and the immutable canon event log.
   Source of truth for the retcon flow (spec §10.1).
   ========================================================= */

const persistedShape = z.object({
  world: storyWorldSchema.nullable(),
  characters: z.array(storyCharacterSchema),
  scene: storySceneSchema.nullable(),
  panels: z.array(storyPanelSchema),
  events: z.array(canonEventSchema),
  canonVersion: z.number().int().nonnegative()
});

export type CanonSnapshot = z.infer<typeof persistedShape>;

export interface UpdateCanonInput {
  eventType: CanonEventType;
  subject: string;
  predicate: string;
  object?: string;
  description: string;
  source: 'user_voice' | 'user_text' | 'agent' | 'system';
  previousValue?: string;
  newValue?: string;
  /**
   * Optional explicit override. Otherwise the store derives affected panels
   * from the subject/object by string match against panel prompts and bubbles.
   */
  affectedPanelIds?: string[];
  affectedCharacterIds?: string[];
}

export interface UpdateCanonResult {
  event: CanonEvent;
  canonVersion: number;
  affectedPanelIds: string[];
  affectedCharacterIds: string[];
}

export class CanonStore {
  private world: StoryWorld | null = null;
  private characters: StoryCharacter[] = [];
  private scene: StoryScene | null = null;
  private panels: StoryPanel[] = [];
  private events: CanonEvent[] = [];
  private canonVersion = 0;

  constructor(private readonly storePath?: string) {}

  /* ----- accessors ----- */

  getWorld(): StoryWorld | null {
    return this.world;
  }
  getCharacters(): StoryCharacter[] {
    return [...this.characters];
  }
  getScene(): StoryScene | null {
    return this.scene;
  }
  getPanels(): StoryPanel[] {
    return [...this.panels];
  }
  getPanel(id: string): StoryPanel | undefined {
    return this.panels.find((p) => p.id === id);
  }
  getEvents(): CanonEvent[] {
    return [...this.events];
  }
  getCanonVersion(): number {
    return this.canonVersion;
  }
  snapshot(): CanonSnapshot {
    return {
      world: this.world,
      characters: this.characters,
      scene: this.scene,
      panels: this.panels,
      events: this.events,
      canonVersion: this.canonVersion
    };
  }

  /* ----- mutations driven by tool results ----- */

  setWorld(world: StoryWorld): StoryWorld {
    this.world = { ...world, canonVersion: this.canonVersion };
    return this.world;
  }

  upsertCharacters(next: StoryCharacter[]): {
    full: StoryCharacter[];
    added: string[];
    updated: string[];
  } {
    const added: string[] = [];
    const updated: string[] = [];
    const byId = new Map(this.characters.map((c) => [c.id, c]));
    for (const c of next) {
      if (byId.has(c.id)) {
        updated.push(c.id);
      } else {
        added.push(c.id);
      }
      byId.set(c.id, c);
    }
    this.characters = [...byId.values()];
    return { full: this.getCharacters(), added, updated };
  }

  setScene(scene: StoryScene): StoryScene {
    this.scene = scene;
    // Mirror panels list from scene if provided (panels arrive separately too)
    if (scene.panels?.length) {
      const byId = new Map(this.panels.map((p) => [p.id, p]));
      for (const p of scene.panels) byId.set(p.id, p);
      this.panels = [...byId.values()].sort((a, b) => a.order - b.order);
    }
    return scene;
  }

  upsertPanel(panel: StoryPanel): StoryPanel {
    const idx = this.panels.findIndex((p) => p.id === panel.id);
    if (idx === -1) this.panels.push(panel);
    else this.panels[idx] = panel;
    this.panels.sort((a, b) => a.order - b.order);
    return panel;
  }

  /* ----- canon mutations ----- */

  applyCanon(input: UpdateCanonInput): UpdateCanonResult {
    const nextVersion = this.canonVersion + 1;
    const affectedPanelIds =
      input.affectedPanelIds && input.affectedPanelIds.length > 0
        ? input.affectedPanelIds
        : this.deriveAffectedPanels(input);
    const affectedCharacterIds =
      input.affectedCharacterIds && input.affectedCharacterIds.length > 0
        ? input.affectedCharacterIds
        : this.deriveAffectedCharacters(input);

    const event: CanonEvent = {
      id: newCanonEventId(),
      worldId: this.world?.id ?? 'pending',
      version: nextVersion,
      eventType: input.eventType,
      subject: input.subject,
      predicate: input.predicate,
      object: input.object,
      description: input.description,
      source: input.source,
      previousValue: input.previousValue,
      newValue: input.newValue,
      affectedPanelIds,
      affectedCharacterIds,
      timestamp: new Date().toISOString()
    };

    this.events.push(event);
    this.canonVersion = nextVersion;

    if (this.world) this.world = { ...this.world, canonVersion: nextVersion };

    // mark panels for regeneration
    for (const id of affectedPanelIds) {
      const idx = this.panels.findIndex((p) => p.id === id);
      if (idx >= 0) {
        this.panels[idx] = {
          ...this.panels[idx],
          status: 'regenerating',
          affectedByCanonEventId: event.id
        };
      }
    }

    // record character relationship/secret updates if shape matches
    if (
      input.eventType === 'relationship_changed' ||
      input.eventType === 'twist_added' ||
      input.eventType === 'fact_changed'
    ) {
      this.applyRelationshipMutation(input, event);
    }

    return {
      event,
      canonVersion: nextVersion,
      affectedPanelIds,
      affectedCharacterIds
    };
  }

  /**
   * Heuristic: a panel is affected if its prompt or any speech bubble
   * mentions the subject or object of the canon event. Tool-driven
   * regenerate calls can override by passing explicit IDs.
   */
  private deriveAffectedPanels(input: UpdateCanonInput): string[] {
    const tokens = [input.subject, input.object]
      .filter((t): t is string => typeof t === 'string' && t.length > 0)
      .map((t) => t.toLowerCase());
    if (tokens.length === 0) return [];
    const hits: string[] = [];
    for (const panel of this.panels) {
      const haystack = [
        panel.prompt ?? '',
        panel.caption ?? '',
        ...panel.speechBubbles.map((b) => b.text)
      ]
        .join(' ')
        .toLowerCase();
      if (tokens.some((t) => haystack.includes(t))) hits.push(panel.id);
    }
    return hits;
  }

  private deriveAffectedCharacters(input: UpdateCanonInput): string[] {
    const tokens = [input.subject, input.object]
      .filter((t): t is string => typeof t === 'string' && t.length > 0)
      .map((t) => t.toLowerCase());
    if (tokens.length === 0) return [];
    return this.characters
      .filter((c) =>
        tokens.some(
          (t) =>
            c.id.toLowerCase() === t ||
            c.name.toLowerCase().includes(t) ||
            c.role.toLowerCase().includes(t)
        )
      )
      .map((c) => c.id);
  }

  private applyRelationshipMutation(input: UpdateCanonInput, event: CanonEvent) {
    if (!input.subject || !input.object) return;
    const subjectChar = this.characters.find(
      (c) => c.id === input.subject || c.name.toLowerCase() === input.subject.toLowerCase()
    );
    const objectChar = this.characters.find(
      (c) =>
        c.id === input.object || c.name.toLowerCase() === (input.object ?? '').toLowerCase()
    );
    if (!subjectChar || !objectChar) return;
    const updated: StoryCharacter = {
      ...subjectChar,
      secret:
        input.eventType === 'twist_added' && input.newValue ? input.newValue : subjectChar.secret,
      relationships: this.mergeRelationship(subjectChar.relationships ?? [], {
        targetCharacterId: objectChar.id,
        label: input.predicate,
        canonVersion: event.version
      })
    };
    const idx = this.characters.findIndex((c) => c.id === subjectChar.id);
    this.characters[idx] = updated;
  }

  private mergeRelationship<T extends { targetCharacterId: string; label: string; canonVersion?: number }>(
    list: T[],
    incoming: T
  ): T[] {
    const idx = list.findIndex((r) => r.targetCharacterId === incoming.targetCharacterId);
    if (idx === -1) return [...list, incoming];
    return list.map((r, i) => (i === idx ? incoming : r));
  }

  reset() {
    this.world = null;
    this.characters = [];
    this.scene = null;
    this.panels = [];
    this.events = [];
    this.canonVersion = 0;
  }

  /* ----- persistence ----- */

  async load(): Promise<void> {
    if (!this.storePath) return;
    try {
      const raw = await readFile(this.storePath, 'utf-8');
      const parsed = persistedShape.parse(JSON.parse(raw));
      this.world = parsed.world;
      this.characters = parsed.characters;
      this.scene = parsed.scene;
      this.panels = parsed.panels;
      this.events = parsed.events;
      this.canonVersion = parsed.canonVersion;
      logger.info(
        { path: this.storePath, version: this.canonVersion, events: this.events.length },
        'canon store loaded'
      );
    } catch (err) {
      const code = (err as NodeJS.ErrnoException).code;
      if (code === 'ENOENT') {
        logger.info({ path: this.storePath }, 'canon store empty (first run)');
        return;
      }
      logger.warn({ err: (err as Error).message }, 'canon store load failed; starting empty');
    }
  }

  async save(): Promise<void> {
    if (!this.storePath) return;
    try {
      await mkdir(dirname(this.storePath), { recursive: true });
      await writeFile(this.storePath, JSON.stringify(this.snapshot(), null, 2), 'utf-8');
    } catch (err) {
      logger.error({ err: (err as Error).message }, 'canon store save failed');
    }
  }
}
