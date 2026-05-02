'use client';

import { useEffect, useRef, useState } from 'react';
import styles from './demo.module.css';
import {
  TRAILER_FRAMES_INITIAL,
  TRAILER_FRAMES_RETCON,
  type TrailerFrame
} from './script';

/* =========================================================
   Cinematic trailer — Ken Burns sequence over the real comic
   images served from /public/demo/. Each frame fades in,
   pans/zooms via CSS transform, and crossfades into the next.
   This is the visible artifact for the Seedance 2.0 step:
   the team can later swap to a real .mp4 by replacing the
   <img> stack with a single <video src="…" autoplay /> —
   the surrounding chrome stays the same.
   ========================================================= */

export function TrailerCinematic({ retconned }: { retconned: boolean }) {
  const frames: TrailerFrame[] = retconned ? TRAILER_FRAMES_RETCON : TRAILER_FRAMES_INITIAL;
  const [current, setCurrent] = useState(0);
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setCurrent(0);
  }, [retconned]);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => {
      setCurrent((c) => (c + 1) % frames.length);
    }, frames[current]?.duration ?? 1800);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [current, frames]);

  const totalDuration = frames.reduce((sum, f) => sum + f.duration, 0);

  return (
    <div className={styles.trailerFrame}>
      <div className={styles.trailerBezel} aria-hidden>
        <span>SEEDANCE 2.0 · STORYBORN EPISODE ZERO</span>
        <span>
          {Math.round(totalDuration / 1000)}s · 16:9 · 720p {retconned ? '· sister cut' : ''}
        </span>
      </div>

      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: '#000',
          overflow: 'hidden'
        }}
      >
        {frames.map((frame, i) => (
          <KenBurnsFrame
            key={`${frame.src}-${i}-${retconned ? 'r' : 'i'}`}
            frame={frame}
            active={i === current}
          />
        ))}

        {/* film grain + vignette */}
        <div
          style={{
            position: 'absolute',
            inset: 0,
            pointerEvents: 'none',
            background:
              'radial-gradient(120% 80% at 50% 50%, transparent 50%, rgba(0,0,0,0.55) 100%)'
          }}
        />

        {/* letterbox bars */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '7%',
            background: '#000',
            pointerEvents: 'none'
          }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '7%',
            background: '#000',
            pointerEvents: 'none'
          }}
        />

        {/* lower-third caption */}
        <div
          key={`cap-${current}-${retconned ? 'r' : 'i'}`}
          style={{
            position: 'absolute',
            left: '4%',
            bottom: '10%',
            color: '#f3eadf',
            fontFamily: 'ui-sans-serif, system-ui',
            fontSize: 14,
            letterSpacing: '0.18em',
            textTransform: 'uppercase',
            fontWeight: 700,
            zIndex: 4,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            background: 'rgba(0,0,0,0.4)',
            padding: '8px 14px',
            borderRadius: 6,
            backdropFilter: 'blur(4px)'
          }}
        >
          <span aria-hidden style={{ width: 4, height: 14, background: '#ff5042' }} />
          {frames[current]?.caption}
        </div>
      </div>

      {/* progress scrubber */}
      <div className={styles.trailerScrub} aria-hidden>
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'linear-gradient(90deg, #ff5042, #3ed8ff)',
            transform: `scaleX(${(current + 1) / frames.length})`,
            transformOrigin: 'left',
            transition: 'transform 1s ease'
          }}
        />
      </div>
    </div>
  );
}

function KenBurnsFrame({ frame, active }: { frame: TrailerFrame; active: boolean }) {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        opacity: active ? 1 : 0,
        transition: 'opacity 700ms ease-out',
        zIndex: active ? 2 : 1
      }}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={frame.src}
        alt=""
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
          objectPosition: 'center',
          transform: active
            ? `scale(${frame.to.scale}) translate(${frame.to.x}%, ${frame.to.y}%)`
            : `scale(${frame.from.scale}) translate(${frame.from.x}%, ${frame.from.y}%)`,
          transition: active ? `transform ${frame.duration}ms ease-out` : 'none'
        }}
      />
    </div>
  );
}
