'use client';

import type { StudioState } from './studio-state';

export function hasExportableEpisode(state: StudioState): boolean {
  return Boolean(state.world && state.scene && state.panels.length > 0);
}

export function buildEpisodeExport(state: StudioState) {
  return {
    exportedAt: new Date().toISOString(),
    sessionId: state.sessionId,
    world: state.world,
    scene: state.scene,
    characters: state.characters,
    panels: state.panels,
    canon: state.canon,
    transcript: state.transcript,
    provenance: {
      source: 'storyborn-web',
      note: 'This export contains only runtime state received from the connected Storyborn server or user-attached assets.'
    }
  };
}

export function downloadJson(filename: string, value: unknown) {
  const blob = new Blob([JSON.stringify(value, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
