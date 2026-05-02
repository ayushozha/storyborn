'use client';

import { Sparkles } from 'lucide-react';
import { useState, type CSSProperties } from 'react';
import type { StoryHorizonItem } from './types';
import styles from './new-story.module.css';

interface HorizonStripProps {
  readonly items: readonly StoryHorizonItem[];
}

export function HorizonStrip({ items }: HorizonStripProps) {
  if (items.length === 0) return null;

  return (
    <section className={styles.horizon} aria-labelledby="new-story-horizon-heading">
      <header className={styles.horizonHeader}>
        <div>
          <p className={styles.horizonEyebrow}>
            <Sparkles size={11} strokeWidth={2.6} />
            COMING SOON
          </p>
          <h3 id="new-story-horizon-heading" className={styles.horizonTitle}>
            On the horizon
          </h3>
        </div>
        <p className={styles.horizonMeta}>{items.length} more on the way</p>
      </header>

      <div className={styles.horizonScroller}>
        {items.map((item) => (
          <HorizonCard key={item.id} item={item} />
        ))}
      </div>
    </section>
  );
}

function HorizonCard({ item }: { item: StoryHorizonItem }) {
  const [imageBroken, setImageBroken] = useState(false);
  const style = { '--card-accent': item.accent } as CSSProperties;

  return (
    <article
      className={styles.horizonCard}
      style={style}
      aria-label={`${item.name} — coming soon. ${item.tagline}`}
    >
      <div className={styles.horizonCover}>
        {imageBroken ? (
          <span className={styles.horizonFallback} aria-hidden>{item.glyph}</span>
        ) : (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={item.imageSrc}
            alt=""
            loading="lazy"
            decoding="async"
            onError={() => setImageBroken(true)}
          />
        )}
        <div className={styles.horizonGradient} aria-hidden />
        <span className={styles.horizonBadge}>SOON</span>
      </div>
      <div className={styles.horizonMetaRow}>
        <span className={styles.horizonName}>{item.name}</span>
        <span className={styles.horizonTagline}>{item.tagline}</span>
      </div>
    </article>
  );
}
