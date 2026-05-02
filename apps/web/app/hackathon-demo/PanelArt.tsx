'use client';

import type { PanelMock } from './script';

/* =========================================================
   PanelArt — renders the *generated* manhwa image for a
   panel. The orchestrator only mounts this once the panel's
   status reaches `ready` so the loading overlays cover the
   pre-render states. The image is served from the Next.js
   /public/demo/ directory (real comic pages produced for
   this demo).
   ========================================================= */

export function PanelArt({ panel }: { panel: PanelMock }) {
  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundImage: `url(${panel.imageUrl})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        animation: 'panelDrift 16s ease-in-out infinite alternate',
        transformOrigin: 'center'
      }}
      aria-label={panel.caption}
    >
      {/* soft gradient + grain so the bubbles read against any image */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 28%, rgba(0,0,0,0) 62%, rgba(0,0,0,0.55) 100%)'
        }}
      />
      <style jsx>{`
        @keyframes panelDrift {
          0% {
            transform: scale(1.04) translate(-1%, 0);
          }
          100% {
            transform: scale(1.1) translate(1%, -1%);
          }
        }
      `}</style>
    </div>
  );
}
