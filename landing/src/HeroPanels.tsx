import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { useEffect, useRef, useState } from 'react';
import { panelDrop, stagger, easeOutExpo } from './variants';

/**
 * Hero panel collage — manhwa-style asymmetric grid that reacts to cursor
 * with a soft spring parallax. Each panel is its own SVG/CSS construction.
 */
export default function HeroPanels() {
  const ref = useRef<HTMLDivElement>(null);
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 80, damping: 18, mass: 1 });
  const sy = useSpring(my, { stiffness: 80, damping: 18, mass: 1 });

  function onMove(e: React.MouseEvent) {
    const r = ref.current?.getBoundingClientRect();
    if (!r) return;
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  }

  function onLeave() {
    mx.set(0);
    my.set(0);
  }

  // Panel offsets — bigger multiplier = more travel
  const t1x = useTransform(sx, (v) => v * 14);
  const t1y = useTransform(sy, (v) => v * 14);
  const t2x = useTransform(sx, (v) => v * 22);
  const t2y = useTransform(sy, (v) => v * 22);
  const t3x = useTransform(sx, (v) => v * -10);
  const t3y = useTransform(sy, (v) => v * -10);
  const t4x = useTransform(sx, (v) => v * 30);
  const t4y = useTransform(sy, (v) => v * 30);

  return (
    <div
      ref={ref}
      className="hero-right"
      onMouseMove={onMove}
      onMouseLeave={onLeave}
      aria-hidden
    >
      <motion.div
        className="panels"
        variants={stagger(0.18, 0.5)}
        initial="hidden"
        animate="show"
      >
        {/* Panel 1 — Cyberpunk Seoul rooftop */}
        <motion.div
          className="panel p1"
          variants={panelDrop}
          style={{ x: t1x, y: t1y }}
          whileHover={{ scale: 1.02, transition: { duration: 0.4, ease: easeOutExpo } }}
        >
          <div className="scene scene-rooftop">
            <Monk />
          </div>
          <Sound className="s1">KRRRSH</Sound>
        </motion.div>

        {/* Panel 2 — Director quote */}
        <motion.div
          className="panel alt p2"
          variants={panelDrop}
          style={{ x: t2x, y: t2y }}
          whileHover={{ rotate: 1.5, transition: { duration: 0.4, ease: easeOutExpo } }}
        >
          <div className="scene scene-bubble">
            <div className="by mono">DIRECTOR · GLM-4.6</div>
            <div className="quote">
              "Beautiful. I'm building tragic cyberpunk Seoul &amp; casting the
              prince and his shadow. Should he seek revenge — or forgiveness?"
            </div>
            <div className="credit mono">→ generate_world · generate_characters · running</div>
          </div>
        </motion.div>

        {/* Panel 3 — live waveform */}
        <motion.div
          className="panel p3"
          variants={panelDrop}
          style={{ x: t3x, y: t3y }}
          whileHover={{ scale: 1.015, transition: { duration: 0.4, ease: easeOutExpo } }}
        >
          <div className="scene scene-wave">
            <div className="wave-head">
              <span className="lab mono">USER · MIC IN</span>
              <span className="live2 mono">REC</span>
            </div>
            <Waveform />
            <div className="wave-foot">
              "Make a dark fantasy manhwa about a failed prince who becomes a
              hacker monk in future Seoul."
            </div>
          </div>
          <Sound className="s2">SPEAK</Sound>
        </motion.div>

        {/* Panel 4 — canon retcon */}
        <motion.div
          className="panel flat p4"
          variants={panelDrop}
          style={{ x: t4x, y: t4y }}
          whileHover={{ rotate: -1.5, transition: { duration: 0.4, ease: easeOutExpo } }}
        >
          <div className="scene scene-canon">
            <div className="head mono">
              <span>CANON · v0.04</span>
              <span>+ 1 RETCON</span>
            </div>
            <div className="body">"Wait. Make the villain secretly his sister."</div>
            <div className="foot mono">
              <span>↻ regenerate · 3 panels</span>
              <span>2.1s</span>
            </div>
          </div>
        </motion.div>

      </motion.div>
    </div>
  );
}

/* ---------------- Sub-components ---------------- */

function Monk() {
  return (
    <div className="figure">
      <svg viewBox="0 0 100 200" preserveAspectRatio="xMidYMax meet">
        {/* rain */}
        <g stroke="#f3ece0" strokeWidth=".4" opacity=".35">
          <line x1="10" y1="10" x2="14" y2="40" />
          <line x1="22" y1="20" x2="26" y2="50" />
          <line x1="80" y1="6" x2="84" y2="36" />
          <line x1="90" y1="22" x2="94" y2="52" />
          <line x1="68" y1="60" x2="72" y2="90" />
          <line x1="44" y1="4" x2="48" y2="34" />
          <line x1="34" y1="60" x2="38" y2="90" />
        </g>
        {/* halos */}
        <motion.circle
          cx="50"
          cy="40"
          r="20"
          fill="none"
          stroke="#00d4ff"
          strokeWidth="0.6"
          opacity=".7"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2.4, delay: 1.2, ease: easeOutExpo }}
        />
        <motion.circle
          cx="50"
          cy="40"
          r="14"
          fill="none"
          stroke="#ff5a3c"
          strokeWidth="0.4"
          opacity=".6"
          initial={{ pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 2.6, delay: 1.4, ease: easeOutExpo }}
        />
        {/* monk silhouette */}
        <motion.path
          d="M50 30 C 42 30 36 36 36 46 C 36 54 40 60 46 62 L 44 80 C 36 84 30 100 30 120 L 32 160 C 32 180 38 196 50 200 L 70 200 C 72 196 70 180 70 160 L 70 120 C 70 100 64 84 56 80 L 54 62 C 60 60 64 54 64 46 C 64 36 58 30 50 30 Z"
          fill="#0a0908"
          stroke="#f3ece0"
          strokeWidth="0.6"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 1 }}
          transition={{ duration: 1.6, delay: 1, ease: easeOutExpo }}
        />
      </svg>
    </div>
  );
}

function Waveform() {
  // 56 bars; randomize once at mount for natural look
  const [bars] = useState(() =>
    Array.from({ length: 56 }, () => ({
      h: 18 + Math.random() * 82,
      d: Math.random() * 1.4,
      o: 0.45 + Math.random() * 0.55
    }))
  );
  return (
    <div className="wave" aria-hidden>
      {bars.map((b, i) => (
        <i
          key={i}
          style={{
            height: `${b.h}%`,
            animationDelay: `-${b.d.toFixed(2)}s`,
            opacity: b.o.toFixed(2)
          }}
        />
      ))}
    </div>
  );
}

function Sound({ className, children }: { className: string; children: React.ReactNode }) {
  return (
    <motion.div
      className={`sound ${className}`}
      initial={{ scale: 0.4, opacity: 0, rotate: -16 }}
      animate={{ scale: 1, opacity: 1, rotate: className === 's1' ? -12 : 6 }}
      transition={{ duration: 0.7, delay: 1.6, ease: [0.34, 1.56, 0.64, 1] }}
    >
      {children}
    </motion.div>
  );
}
