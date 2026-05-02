import type { ReadonlyURLSearchParams } from 'next/navigation';
import type {
  NewStorySelection,
  StoryBlockId,
  StoryFormatId
} from '@/components/studio/new-story/types';

type SelectionParams = URLSearchParams | ReadonlyURLSearchParams;

interface SelectionAllowList {
  readonly validFormats: ReadonlySet<string>;
  readonly validBlocks: ReadonlySet<string>;
}

export function parseSelectionFromParams(
  params: SelectionParams,
  allow: SelectionAllowList
): NewStorySelection {
  const format = params.get('format');
  const block = params.get('block');
  return {
    format: format && allow.validFormats.has(format) ? (format as StoryFormatId) : null,
    block: block && allow.validBlocks.has(block) ? (block as StoryBlockId) : null
  };
}

export function buildProjectHref(selection: NewStorySelection): string {
  const params = new URLSearchParams();
  if (selection.format) params.set('format', selection.format);
  if (selection.block) params.set('block', selection.block);
  const query = params.toString();
  return query ? `/project/new?${query}` : '/project/new';
}

export function isSelectionComplete(selection: NewStorySelection): boolean {
  return selection.format !== null && selection.block !== null;
}
