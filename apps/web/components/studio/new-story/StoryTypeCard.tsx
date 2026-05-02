'use client';

import { Check } from 'lucide-react';
import { useState, type CSSProperties } from 'react';
import styles from './new-story.module.css';

interface StoryTypeCardProps {
  readonly id: string;
  readonly name: string;
  readonly tagline: string;
  readonly imageSrc: string;
  readonly accent: string;
  readonly glyph: string;
  readonly selected: boolean;
  readonly onSelect: (id: string) => void;
}

export function StoryTypeCard({
  id,
  name,
  tagline,
  imageSrc,
  accent,
  glyph,
  selected,
  onSelect
}: StoryTypeCardProps) {
  const [imageBroken, setImageBroken] = useState(false);
  const style = { '--card-accent': accent } as CSSProperties;

  return (
    <button
      type="button"
      className={`${styles.card} ${selected ? styles.cardSelected : ''}`}
      style={style}
      onClick={() => onSelect(id)}
      aria-pressed={selected}
      aria-label={`${name}. ${tagline}`}
    >
      <div className={styles.cover}>
        {imageBroken ? (
          <span className={styles.coverFallback} aria-hidden>{glyph}</span>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={imageSrc}
            alt=""
            loading="lazy"
            decoding="async"
            onError={() => setImageBroken(true)}
          />
        )}
        <div className={styles.coverGradient} aria-hidden />
        {selected ? (
          <span className={styles.checkBadge} aria-hidden>
            <Check size={14} strokeWidth={3} />
          </span>
        ) : null}
      </div>
      <div className={styles.meta}>
        <span className={styles.cardName}>{name}</span>
        <span className={styles.cardTagline}>{tagline}</span>
      </div>
    </button>
  );
}
