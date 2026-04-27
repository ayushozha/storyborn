import { randomUUID } from 'node:crypto';

const slug = () => Math.random().toString(36).slice(2, 8);

export const newSessionId = () => `sess_${Date.now().toString(36)}_${slug()}`;
export const newWorldId = () => `world_${slug()}`;
export const newCharacterId = () => `char_${slug()}`;
export const newSceneId = () => `scene_${slug()}`;
export const newPanelId = () => `panel_${slug()}`;
export const newCanonEventId = () => `canon_${Date.now().toString(36)}_${slug()}`;
export const newAgentActivityId = () => `act_${Date.now().toString(36)}_${slug()}`;
export const newDialogueId = () => `line_${slug()}`;
export const newSpeechBubbleId = () => `bub_${slug()}`;
export const uuid = randomUUID;
