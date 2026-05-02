import { asc } from 'drizzle-orm';
import { db } from '../client';
import { storyBlocks, storyFormats, storyHorizon } from '../schema';
import type {
  HorizonCategory,
  StoryBlock,
  StoryFormat,
  StoryFormatGroup,
  StoryHorizonItem
} from '@/components/studio/new-story/types';

export async function loadStoryCatalog(): Promise<{
  formats: StoryFormat[];
  blocks: StoryBlock[];
  horizon: StoryHorizonItem[];
}> {
  const [formatRows, blockRows, horizonRows] = await Promise.all([
    db.select().from(storyFormats).orderBy(asc(storyFormats.sortOrder)),
    db.select().from(storyBlocks).orderBy(asc(storyBlocks.sortOrder)),
    db.select().from(storyHorizon).orderBy(asc(storyHorizon.sortOrder))
  ]);

  return {
    formats: formatRows.map((row) => ({
      id: row.id as StoryFormat['id'],
      name: row.name,
      tagline: row.tagline,
      group: row.groupKey as StoryFormatGroup,
      imageSrc: row.imagePath,
      accent: row.accent,
      glyph: row.glyph
    })),
    blocks: blockRows.map((row) => ({
      id: row.id as StoryBlock['id'],
      name: row.name,
      tagline: row.tagline,
      imageSrc: row.imagePath,
      accent: row.accent,
      glyph: row.glyph
    })),
    horizon: horizonRows.map((row) => ({
      id: row.id,
      name: row.name,
      tagline: row.tagline,
      category: row.category as HorizonCategory,
      imageSrc: row.imagePath,
      accent: row.accent,
      glyph: row.glyph
    }))
  };
}
