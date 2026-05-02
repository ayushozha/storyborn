import type { Metadata } from 'next';
import { NewStoryModal } from '@/components/studio/new-story/NewStoryModal';
import { loadStoryCatalog } from '@/db/queries/catalog';
import { parseSelectionFromParams } from '@/lib/new-story/selection';

export const metadata: Metadata = {
  title: 'Start a new story · Storyborn',
  description: 'Pick a format and the building block you want to design first.'
};

export const dynamic = 'force-dynamic';

interface NewStoryPageProps {
  readonly searchParams: Promise<Record<string, string | string[] | undefined>>;
}

export default async function NewStoryPage({ searchParams }: NewStoryPageProps) {
  const resolved = await searchParams;
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(resolved)) {
    if (typeof value === 'string') {
      params.set(key, value);
    }
  }

  const catalog = await loadStoryCatalog();
  const validFormats = new Set(catalog.formats.map((f) => f.id));
  const validBlocks = new Set(catalog.blocks.map((b) => b.id));
  const selection = parseSelectionFromParams(params, { validFormats, validBlocks });

  return (
    <main className="new-story-route">
      <NewStoryModal
        formats={catalog.formats}
        blocks={catalog.blocks}
        horizon={catalog.horizon}
        initialSelection={selection}
      />
    </main>
  );
}
