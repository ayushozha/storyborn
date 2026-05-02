'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ArrowRight, Sparkles, X } from 'lucide-react';
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MouseEvent
} from 'react';
import { HorizonStrip } from './HorizonStrip';
import { NewStoryPicker } from './NewStoryPicker';
import type {
  NewStorySelection,
  StoryBlock,
  StoryBlockId,
  StoryFormat,
  StoryFormatId,
  StoryHorizonItem
} from './types';
import { buildProjectHref, isSelectionComplete } from '@/lib/new-story/selection';
import styles from './new-story.module.css';

interface NewStoryModalProps {
  readonly formats: readonly StoryFormat[];
  readonly blocks: readonly StoryBlock[];
  readonly horizon: readonly StoryHorizonItem[];
  readonly initialSelection?: NewStorySelection;
  readonly closeHref?: string;
}

const FALLBACK_CLOSE_HREF = '/dashboard';

export function NewStoryModal({
  formats,
  blocks,
  horizon,
  initialSelection,
  closeHref = FALLBACK_CLOSE_HREF
}: NewStoryModalProps) {
  const router = useRouter();
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const [selection, setSelection] = useState<NewStorySelection>(
    () => initialSelection ?? { format: null, block: null }
  );

  const close = useCallback(() => {
    router.push(closeHref);
  }, [router, closeHref]);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [close]);

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    dialogRef.current?.focus();
  }, []);

  const formatLabel = useMemo(
    () => formats.find((format) => format.id === selection.format)?.name ?? null,
    [formats, selection.format]
  );
  const blockLabel = useMemo(
    () => blocks.find((block) => block.id === selection.block)?.name ?? null,
    [blocks, selection.block]
  );

  const ready = isSelectionComplete(selection);
  const projectHref = buildProjectHref(selection);

  function selectFormat(id: StoryFormatId) {
    setSelection((current) => ({ ...current, format: id }));
  }

  function selectBlock(id: StoryBlockId) {
    setSelection((current) => ({ ...current, block: id }));
  }

  function onBackdropClick(event: MouseEvent<HTMLDivElement>) {
    if (event.target === event.currentTarget) {
      close();
    }
  }

  return (
    <div
      className={styles.backdrop}
      onClick={onBackdropClick}
      role="presentation"
    >
      <div
        ref={dialogRef}
        className={styles.modal}
        role="dialog"
        aria-modal="true"
        aria-labelledby="new-story-title"
        tabIndex={-1}
      >
        <header className={styles.header}>
          <div className={styles.headerLeft}>
            <p className={styles.eyebrow}>
              <span className={styles.glyph}>新</span>
              NEW STORY
            </p>
            <h2 id="new-story-title" className={styles.title}>
              What are you <em>making</em>?
            </h2>
          </div>
          <button
            type="button"
            className={styles.closeBtn}
            onClick={close}
            aria-label="Close new story picker"
          >
            <X size={18} />
          </button>
        </header>

        <div className={styles.scrollHost}>
          <NewStoryPicker
            formats={formats}
            blocks={blocks}
            selectedFormat={selection.format}
            selectedBlock={selection.block}
            onSelectFormat={selectFormat}
            onSelectBlock={selectBlock}
          />
          <HorizonStrip items={horizon} />
        </div>

        <footer className={styles.footer}>
          <div className={styles.summary}>
            <span
              className={`${styles.summaryPill} ${formatLabel ? '' : styles.empty}`}
            >
              <span className={styles.summaryDot} />
              {formatLabel ? `Format · ${formatLabel}` : 'Format · pick one'}
            </span>
            <span
              className={`${styles.summaryPill} ${blockLabel ? '' : styles.empty}`}
            >
              <span className={styles.summaryDot} />
              {blockLabel ? `Design first · ${blockLabel}` : 'Design first · pick one'}
            </span>
          </div>
          <div className={styles.actions}>
            <button type="button" className={styles.btnGhost} onClick={close}>
              Cancel
            </button>
            <Link
              href={projectHref}
              className={styles.btnPrimary}
              aria-disabled={!ready}
              tabIndex={ready ? 0 : -1}
            >
              <Sparkles size={15} strokeWidth={2.4} />
              Start the story
              <ArrowRight size={15} strokeWidth={2.4} />
            </Link>
          </div>
        </footer>
      </div>
    </div>
  );
}
