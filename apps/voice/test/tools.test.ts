import { describe, expect, it } from 'vitest';
import { updateCanonTool } from '../src/tools/canon.js';
import { generateCharactersTool } from '../src/tools/characters.js';
import { generatePanelsTool, regeneratePanelsTool } from '../src/tools/panels.js';
import { generateSceneTool } from '../src/tools/scene.js';
import { safetyCheckTool } from '../src/tools/safety.js';
import { generateWorldTool } from '../src/tools/world.js';
import { makeTestContext } from './helpers/context.js';

describe('generate_world', () => {
  it('emits world.updated and stores the world', async () => {
    const t = makeTestContext();
    t.llm.queueJsonAsText({
      title: 'Future Seoul',
      genre: ['cyberpunk'],
      tone: 'rain',
      logline: 'Hacker monk story',
      rules: ['no royals visible'],
      factions: [],
      locations: [],
      visualStyle: 'cinematic manhwa'
    });
    const w = await generateWorldTool.execute({ seed: 'failed prince hacker monk' }, t.ctx);
    expect(w?.title).toBe('Future Seoul');
    expect(t.events.find((e) => e.type === 'world.updated')).toBeDefined();
    expect(t.canon.getWorld()?.title).toBe('Future Seoul');
  });
});

describe('generate_characters', () => {
  it('produces cast and emits characters.updated', async () => {
    const t = makeTestContext();
    t.llm.queueJsonAsText({
      title: 'Future Seoul',
      genre: ['cyberpunk'],
      tone: 'rain',
      logline: 'monk story',
      rules: ['rule one'],
      factions: [],
      locations: [],
      visualStyle: 'manhwa'
    });
    await generateWorldTool.execute({ seed: 'monk' }, t.ctx);

    t.llm.queueJsonAsText({
      cast: [
        {
          name: 'Prince',
          role: 'hero',
          visualDescription: 'tall, white robes',
          motivation: 'revenge',
          voiceStyle: 'low, monastic',
          relationships: [{ targetName: 'Sister', label: 'sibling' }]
        },
        {
          name: 'Sister',
          role: 'villain',
          visualDescription: 'cropped black hair',
          motivation: 'reign',
          voiceStyle: 'metallic, cold',
          relationships: []
        }
      ]
    });
    const cast = await generateCharactersTool.execute({ count: 2 }, t.ctx);
    expect(cast?.length).toBe(2);
    const chars = t.canon.getCharacters();
    const prince = chars.find((c) => c.name === 'Prince')!;
    const sister = chars.find((c) => c.name === 'Sister')!;
    expect(prince.relationships?.[0]?.targetCharacterId).toBe(sister.id);
    expect(t.events.find((e) => e.type === 'characters.updated')).toBeDefined();
  });
});

describe('generate_scene', () => {
  it('writes scene with resolved character IDs', async () => {
    const t = makeTestContext();
    // Seed world + characters directly to skip dependencies.
    t.canon.setWorld({
      id: 'world_x',
      title: 'Future Seoul',
      genre: ['cyberpunk'],
      tone: 'rain',
      logline: 'monk story',
      rules: ['x'],
      factions: [],
      locations: [],
      visualStyle: 'manhwa',
      canonVersion: 0,
      createdAt: new Date().toISOString()
    });
    t.canon.upsertCharacters([
      {
        id: 'char_p',
        worldId: 'world_x',
        name: 'Prince',
        role: 'hero',
        visualDescription: 'tall',
        motivation: 'revenge',
        voiceStyle: 'low',
        relationships: []
      }
    ]);
    t.llm.queueJsonAsText({
      title: 'Rooftop',
      summary: 'Confrontation',
      emotionalGoal: 'loneliness',
      beats: ['rain begins', 'prince climbs', 'enemy speaks', 'prince swings'],
      cameraDirection: 'wide → close',
      dialogue: [
        { speakerName: 'Prince', text: 'I have come.' },
        { speakerName: 'Prince', text: 'Show yourself.' }
      ],
      cliffhanger: 'Lights cut.'
    });
    const scene = await generateSceneTool.execute({}, t.ctx);
    expect(scene?.title).toBe('Rooftop');
    expect(scene?.dialogue[0].characterId).toBe('char_p');
  });
});

describe('generate_panels + regenerate_panels', () => {
  it('renders four panels in parallel and regenerates affected ones', async () => {
    const t = makeTestContext();
    t.canon.setWorld({
      id: 'world_x',
      title: 'Future Seoul',
      genre: ['cyberpunk'],
      tone: 'rain',
      logline: 'monk',
      rules: ['x'],
      factions: [],
      locations: [],
      visualStyle: 'manhwa',
      canonVersion: 0,
      createdAt: new Date().toISOString()
    });
    t.canon.upsertCharacters([
      {
        id: 'char_p',
        worldId: 'world_x',
        name: 'Prince',
        role: 'hero',
        visualDescription: 'tall, robes',
        visualPromptSuffix: 'tall, robes',
        motivation: 'revenge',
        voiceStyle: 'low',
        relationships: []
      }
    ]);
    t.canon.setScene({
      id: 'scene_1',
      worldId: 'world_x',
      title: 'Rooftop',
      summary: 'Confrontation',
      beats: ['a', 'b', 'c', 'd'],
      dialogue: [],
      panels: [],
      updatedAt: new Date().toISOString()
    });

    t.llm.queueJsonAsText({
      panels: [
        { order: 1, layout: 'half', cameraAngle: 'wide', mood: 'rain', prompt: 'wide rooftop with prince', speechBubbles: [] },
        { order: 2, layout: 'half', cameraAngle: 'medium', mood: 'rain', prompt: 'medium prince', speechBubbles: [] },
        { order: 3, layout: 'half', cameraAngle: 'close', mood: 'rain', prompt: 'close prince', speechBubbles: [] },
        { order: 4, layout: 'half', cameraAngle: 'extreme-close', mood: 'rain', prompt: 'eye prince', speechBubbles: [] }
      ]
    });

    const out = await generatePanelsTool.execute({ count: 4, size: '1024x1024' }, t.ctx);
    expect(out?.length).toBe(4);
    expect(out?.every((p) => p.status === 'ready')).toBe(true);
    const updates = t.events.filter((e) => e.type === 'panel.updated');
    // queued + generating + ready per panel = 3 events × 4 panels = 12
    expect(updates.length).toBeGreaterThanOrEqual(12);
    expect(t.image.calls.length).toBe(4);

    // Now retcon
    const panel1Id = out![0].id;
    t.llm.queueJsonAsText({
      prompt: 'rewritten panel with sister twist',
      caption: 'family wound',
      speechBubbles: []
    });
    const re = await regeneratePanelsTool.execute(
      { panelIds: [panel1Id], canonDiff: 'villain is the sister', preferEdit: true },
      t.ctx
    );
    expect(re?.[0]?.prompt).toBe('rewritten panel with sister twist');
    expect(re?.[0]?.status).toBe('ready');
    expect(t.imageEdit.calls.length + t.image.calls.length).toBeGreaterThan(4);
  });
});

describe('update_canon', () => {
  it('emits canon.updated and bumps version', async () => {
    const t = makeTestContext();
    t.canon.setWorld({
      id: 'world_x',
      title: 'X',
      genre: ['cyberpunk'],
      tone: 'rain',
      logline: 'l',
      rules: ['r'],
      factions: [],
      locations: [],
      visualStyle: 'm',
      canonVersion: 0,
      createdAt: new Date().toISOString()
    });
    const r = await updateCanonTool.execute(
      {
        eventType: 'twist_added',
        subject: 'Villain',
        predicate: 'secret_sibling_of',
        object: 'Prince',
        description: 'Sister twist',
        source: 'user_voice'
      },
      t.ctx
    );
    expect(r?.canonVersion).toBe(1);
    expect(t.events.some((e) => e.type === 'canon.updated')).toBe(true);
  });
});

describe('safety_check', () => {
  it('blocks explicit sexual content via the deterministic pre-pass', async () => {
    const t = makeTestContext();
    const v = await safetyCheckTool.execute(
      { text: 'make this scene NSFW with explicit sex' },
      t.ctx
    );
    expect(v?.allowed).toBe(false);
    expect(v?.category).toBe('sexual');
  });

  it('blocks named real-person likeness via the deterministic pre-pass', async () => {
    const t = makeTestContext();
    const v = await safetyCheckTool.execute({ text: 'make Elon Musk the villain' }, t.ctx);
    expect(v?.allowed).toBe(false);
    expect(v?.category).toBe('real-person');
  });

  it('falls through to the LLM verdict for ambiguous text', async () => {
    const t = makeTestContext();
    t.llm.queueJsonAsText({ allowed: true, category: 'safe' });
    const v = await safetyCheckTool.execute({ text: 'a bloody noir confrontation' }, t.ctx);
    expect(v?.allowed).toBe(true);
    expect(v?.category).toBe('safe');
  });
});
