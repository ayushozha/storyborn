import { config } from 'dotenv';

config({ path: '.env.local' });
config();

import { sql } from 'drizzle-orm';
import {
  STORY_BLOCKS,
  STORY_FORMATS,
  STORY_HORIZON
} from '@/components/studio/new-story/catalog';
import { db, pool } from './client';
import { storyBlocks, storyFormats, storyHorizon } from './schema';

async function main() {
  const formatRows = STORY_FORMATS.map((format, index) => ({
    id: format.id,
    name: format.name,
    tagline: format.tagline,
    groupKey: format.group,
    imagePath: format.imageSrc,
    accent: format.accent,
    glyph: format.glyph,
    sortOrder: index
  }));

  const blockRows = STORY_BLOCKS.map((block, index) => ({
    id: block.id,
    name: block.name,
    tagline: block.tagline,
    imagePath: block.imageSrc,
    accent: block.accent,
    glyph: block.glyph,
    sortOrder: index
  }));

  const horizonRows = STORY_HORIZON.map((item, index) => ({
    id: item.id,
    name: item.name,
    tagline: item.tagline,
    category: item.category,
    imagePath: item.imageSrc,
    accent: item.accent,
    glyph: item.glyph,
    sortOrder: index
  }));

  await db
    .insert(storyFormats)
    .values(formatRows)
    .onConflictDoUpdate({
      target: storyFormats.id,
      set: {
        name: sql`excluded.name`,
        tagline: sql`excluded.tagline`,
        groupKey: sql`excluded.group_key`,
        imagePath: sql`excluded.image_path`,
        accent: sql`excluded.accent`,
        glyph: sql`excluded.glyph`,
        sortOrder: sql`excluded.sort_order`
      }
    });

  await db
    .insert(storyBlocks)
    .values(blockRows)
    .onConflictDoUpdate({
      target: storyBlocks.id,
      set: {
        name: sql`excluded.name`,
        tagline: sql`excluded.tagline`,
        imagePath: sql`excluded.image_path`,
        accent: sql`excluded.accent`,
        glyph: sql`excluded.glyph`,
        sortOrder: sql`excluded.sort_order`
      }
    });

  await db
    .insert(storyHorizon)
    .values(horizonRows)
    .onConflictDoUpdate({
      target: storyHorizon.id,
      set: {
        name: sql`excluded.name`,
        tagline: sql`excluded.tagline`,
        category: sql`excluded.category`,
        imagePath: sql`excluded.image_path`,
        accent: sql`excluded.accent`,
        glyph: sql`excluded.glyph`,
        sortOrder: sql`excluded.sort_order`
      }
    });

  console.log(
    `Seeded ${formatRows.length} formats, ${blockRows.length} blocks, ${horizonRows.length} horizon items.`
  );
  await pool.end();
}

main().catch(async (error) => {
  console.error(error);
  await pool.end().catch(() => {});
  process.exit(1);
});
