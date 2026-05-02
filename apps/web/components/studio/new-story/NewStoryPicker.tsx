'use client';

import { Fragment, useMemo } from 'react';
import { FORMAT_GROUP_LABEL, FORMAT_GROUP_ORDER } from './catalog';
import { StoryTypeCard } from './StoryTypeCard';
import type {
  StoryBlock,
  StoryBlockId,
  StoryFormat,
  StoryFormatGroup,
  StoryFormatId
} from './types';
import styles from './new-story.module.css';

interface NewStoryPickerProps {
  readonly formats: readonly StoryFormat[];
  readonly blocks: readonly StoryBlock[];
  readonly selectedFormat: StoryFormatId | null;
  readonly selectedBlock: StoryBlockId | null;
  readonly onSelectFormat: (id: StoryFormatId) => void;
  readonly onSelectBlock: (id: StoryBlockId) => void;
}

export function NewStoryPicker({
  formats,
  blocks,
  selectedFormat,
  selectedBlock,
  onSelectFormat,
  onSelectBlock
}: NewStoryPickerProps) {
  const formatsByGroup = useMemo(() => groupFormats(formats), [formats]);

  return (
    <div className={styles.body}>
      <section
        className={styles.pane}
        aria-labelledby="new-story-format-heading"
      >
        <header className={styles.paneHeader}>
          <h3 id="new-story-format-heading" className={styles.paneTitle}>
            Pick a format
          </h3>
          <span className={styles.paneMeta}>{formats.length} formats</span>
        </header>

        {FORMAT_GROUP_ORDER.map((group) => {
          const items = formatsByGroup.get(group);
          if (!items || items.length === 0) return null;
          return (
            <Fragment key={group}>
              <p className={styles.groupLabel}>{FORMAT_GROUP_LABEL[group]}</p>
              <div className={styles.cardGrid}>
                {items.map((format) => (
                  <StoryTypeCard
                    key={format.id}
                    id={format.id}
                    name={format.name}
                    tagline={format.tagline}
                    imageSrc={format.imageSrc}
                    accent={format.accent}
                    glyph={format.glyph}
                    selected={selectedFormat === format.id}
                    onSelect={(id) => onSelectFormat(id as StoryFormatId)}
                  />
                ))}
              </div>
            </Fragment>
          );
        })}
      </section>

      <div className={styles.divider} role="separator" aria-orientation="vertical" />

      <section className={styles.pane} aria-labelledby="new-story-block-heading">
        <header className={styles.paneHeader}>
          <h3 id="new-story-block-heading" className={styles.paneTitle}>
            Design first
          </h3>
          <span className={styles.paneMeta}>{blocks.length} blocks</span>
        </header>

        <div className={styles.cardGrid}>
          {blocks.map((block) => (
            <StoryTypeCard
              key={block.id}
              id={block.id}
              name={block.name}
              tagline={block.tagline}
              imageSrc={block.imageSrc}
              accent={block.accent}
              glyph={block.glyph}
              selected={selectedBlock === block.id}
              onSelect={(id) => onSelectBlock(id as StoryBlockId)}
            />
          ))}
        </div>
      </section>
    </div>
  );
}

function groupFormats(formats: readonly StoryFormat[]) {
  const map = new Map<StoryFormatGroup, StoryFormat[]>();
  for (const format of formats) {
    const existing = map.get(format.group);
    if (existing) {
      existing.push(format);
    } else {
      map.set(format.group, [format]);
    }
  }
  return map;
}
