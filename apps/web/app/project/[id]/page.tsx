'use client';

import { useState, useEffect, type ChangeEvent } from 'react';
import {
  Mic,
  Send,
  Sparkles,
  RotateCcw,
  Plus,
  ChevronRight,
  Volume2,
  VolumeX,
  Image as ImageIcon,
  Film,
} from 'lucide-react';

export default function StorybornStudio() {
  const [mounted, setMounted] = useState(false);
  const [time, setTime] = useState(51);
  const [listening, setListening] = useState(false);
  const [text, setText] = useState('');
  const [hover, setHover] = useState<number | null>(null);

  const [levels, setLevels] = useState({
    user: 0.15,
    director: 0.7,
    kai: 0.0,
    seraphina: 0.42,
  });
  const vuPeak = { user: 0.3, director: 0.85, kai: 0.1, seraphina: 0.55 };

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 80);
    const i = setInterval(() => setTime((s) => s + 1), 1000);
    const j = setInterval(() => {
      setLevels({
        user: 0.05 + Math.random() * 0.25,
        director: 0.45 + Math.random() * 0.45,
        kai: Math.random() * 0.12,
        seraphina: 0.18 + Math.random() * 0.45,
      });
    }, 180);
    return () => {
      clearTimeout(t);
      clearInterval(i);
      clearInterval(j);
    };
  }, []);

  const fmt = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#F1EBDC',
        color: '#1A1612',
        fontFamily: "'Geist', system-ui, sans-serif",
        position: 'relative',
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Fraunces:opsz,wght@9..144,300;9..144,400;9..144,500&family=Geist:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500;600&family=Noto+Serif+KR:wght@400;500&display=swap');

        * { box-sizing: border-box; -webkit-font-smoothing: antialiased; }
        body { margin: 0; }

        @keyframes breathe { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.03); } }
        @keyframes pulse-soft { 0%, 100% { opacity: 1; } 50% { opacity: 0.5; } }
        @keyframes pulse-rec { 0%, 100% { opacity: 1; box-shadow: 0 0 0 0 rgba(221, 63, 26, 0.5); } 50% { opacity: 0.7; box-shadow: 0 0 0 4px rgba(221, 63, 26, 0); } }
        @keyframes shimmer-vio { 0% { transform: translateX(-110%) skewX(-14deg); } 100% { transform: translateX(220%) skewX(-14deg); } }
        @keyframes wave-bar { 0%, 100% { transform: scaleY(0.3); } 50% { transform: scaleY(1); } }
        @keyframes blink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
        @keyframes fade-up { from { opacity: 0; transform: translateY(12px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes spin-slow { to { transform: rotate(360deg); } }
        @keyframes scan { 0% { transform: translateY(-110%); opacity: 0; } 15% { opacity: 1; } 85% { opacity: 1; } 100% { transform: translateY(110%); opacity: 0; } }

        .display { font-family: 'DM Serif Display', serif; }
        .serif { font-family: 'Fraunces', Georgia, serif; font-weight: 400; }
        .serif-i { font-family: 'Fraunces', Georgia, serif; font-style: italic; font-weight: 300; }
        .sans { font-family: 'Geist', system-ui, sans-serif; }
        .mono { font-family: 'JetBrains Mono', monospace; }
        .kr { font-family: 'Noto Serif KR', serif; }

        .grain {
          position: fixed; inset: 0; pointer-events: none; opacity: 0.35; z-index: 1;
          mix-blend-mode: multiply;
          background-image: url("data:image/svg+xml;utf8,<svg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.7' numOctaves='2'/></filter><rect width='100%25' height='100%25' filter='url(%23n)' opacity='0.16'/></svg>");
        }

        .section-title {
          display: flex; align-items: center; gap: 10px;
          padding: 0 0 10px;
          margin-bottom: 14px;
          border-bottom: 0.5px solid rgba(26, 22, 18, 0.12);
        }
        .section-title .kr-mark { font-family: 'Noto Serif KR', serif; font-size: 13px; color: #DD3F1A; }
        .section-title .label {
          font-family: 'JetBrains Mono', monospace;
          font-size: 9px; letter-spacing: 0.24em; color: #5A4D3F; font-weight: 600;
        }
        .section-title .meta {
          margin-left: auto;
          font-family: 'JetBrains Mono', monospace;
          font-size: 9px; letter-spacing: 0.12em; color: #A89886; font-weight: 500;
        }

        .live-dot {
          width: 6px; height: 6px; border-radius: 999px;
          background: #DD3F1A;
          animation: pulse-rec 1.4s ease-in-out infinite;
        }

        .panel-frame-light {
          position: relative;
          aspect-ratio: 16 / 10;
          border-radius: 3px;
          overflow: hidden;
          background: #06030C;
          box-shadow:
            0 24px 48px -12px rgba(80, 50, 30, 0.18),
            0 6px 14px -4px rgba(80, 50, 30, 0.1),
            0 0 0 0.5px rgba(26, 22, 18, 0.08);
          transition: transform 0.4s cubic-bezier(0.2, 0.8, 0.2, 1);
        }
        .panel-frame-light:hover { transform: translateY(-3px); }
        .panel-frame-light.regen {
          box-shadow:
            0 24px 48px -12px rgba(42, 63, 95, 0.25),
            0 6px 14px -4px rgba(42, 63, 95, 0.15),
            0 0 0 1px rgba(157, 123, 255, 0.5);
        }
        .panel-shimmer::before {
          content: '';
          position: absolute; inset: 0;
          background: linear-gradient(100deg, transparent 30%, rgba(157, 123, 255, 0.32) 50%, transparent 70%);
          background-size: 240% 100%;
          animation: shimmer-vio 3s ease-in-out infinite;
          pointer-events: none;
          z-index: 4;
        }
        .scan-line::after {
          content: '';
          position: absolute; left: 0; right: 0; height: 1px;
          background: linear-gradient(90deg, transparent, rgba(157, 123, 255, 0.7), transparent);
          animation: scan 2.8s ease-in-out infinite;
          pointer-events: none;
          z-index: 5;
        }

        .director-monitor {
          aspect-ratio: 4 / 3;
          background: #0A0810;
          border-radius: 3px;
          position: relative;
          overflow: hidden;
          border: 0.5px solid rgba(26, 22, 18, 0.2);
          box-shadow: inset 0 0 0 1px rgba(0,0,0,0.3), 0 4px 12px rgba(0,0,0,0.08);
        }

        .vu-track {
          flex: 1;
          height: 6px;
          background: rgba(26, 22, 18, 0.1);
          border-radius: 1px;
          position: relative;
          overflow: hidden;
        }
        .vu-fill {
          height: 100%;
          background: linear-gradient(90deg, #2D8659 0%, #2D8659 60%, #B89A2D 75%, #DD3F1A 92%, #DD3F1A 100%);
          border-radius: 1px;
          transition: width 0.18s linear;
          position: relative;
        }
        .vu-peak {
          position: absolute; top: -1px; bottom: -1px; width: 1.5px;
          background: #DD3F1A;
          transition: left 0.4s ease-out;
        }

        .agent-row {
          display: grid;
          grid-template-columns: 14px 1fr auto;
          gap: 10px;
          padding: 8px 0;
          align-items: center;
          border-bottom: 0.5px solid rgba(26, 22, 18, 0.06);
          cursor: pointer;
          transition: padding 0.2s ease;
        }
        .agent-row:hover { padding-left: 2px; }
        .agent-row:last-child { border-bottom: none; }
        .agent-dot { width: 7px; height: 7px; border-radius: 999px; }
        .agent-dot.live { animation: pulse-soft 1.5s ease-in-out infinite; }

        .cast-row {
          display: grid; grid-template-columns: 24px 1fr auto;
          gap: 12px; align-items: baseline;
          padding: 12px 0;
          border-bottom: 0.5px solid rgba(26, 22, 18, 0.06);
          cursor: pointer;
          transition: padding 0.2s ease;
        }
        .cast-row:hover { padding-left: 4px; }
        .cast-row:last-child { border-bottom: none; }

        .canon-row {
          display: grid; grid-template-columns: 36px 1fr;
          gap: 12px;
          padding: 10px 0;
          border-bottom: 0.5px solid rgba(26, 22, 18, 0.06);
          cursor: pointer;
        }
        .canon-row:last-child { border-bottom: none; }

        .stat-cell {
          padding: 10px 0;
          border-bottom: 0.5px solid rgba(26, 22, 18, 0.08);
        }
        .stat-cell:last-child { border-bottom: none; }
        .stat-cell .label {
          font-family: 'JetBrains Mono', monospace;
          font-size: 8px; letter-spacing: 0.22em; color: #A89886; font-weight: 600;
          margin-bottom: 4px;
        }
        .stat-cell .value {
          font-family: 'DM Serif Display', serif;
          font-size: 22px; color: #1A1612; line-height: 1;
        }

        .kbd {
          font-family: 'JetBrains Mono', monospace;
          font-size: 10px;
          padding: 3px 7px;
          background: #FBF7EE;
          border: 0.5px solid rgba(26, 22, 18, 0.2);
          border-bottom-width: 1.5px;
          border-radius: 3px;
          color: #1A1612;
          font-weight: 500;
          box-shadow: 0 1px 0 rgba(26, 22, 18, 0.04);
        }

        .next-chip {
          font-family: 'Fraunces', serif;
          font-size: 13px;
          padding: 7px 16px;
          background: transparent;
          border: 0.5px solid rgba(26, 22, 18, 0.18);
          border-radius: 999px;
          color: #4A3D31;
          cursor: pointer;
          transition: all 0.25s ease;
        }
        .next-chip:hover {
          background: rgba(221, 63, 26, 0.06);
          border-color: rgba(221, 63, 26, 0.4);
          color: #DD3F1A;
        }
        .next-chip.primary {
          background: #1A1612;
          color: #F1EBDC;
          border-color: #1A1612;
        }
        .next-chip.primary:hover { background: #2A1F18; }

        .pill-action {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 5px 11px;
          background: #FBF7EE;
          border: 0.5px solid rgba(26, 22, 18, 0.16);
          border-radius: 999px;
          color: #4A3D31;
          font-family: 'JetBrains Mono', monospace;
          font-size: 10px;
          letter-spacing: 0.08em;
          cursor: pointer;
          transition: all 0.2s ease;
        }
        .pill-action:hover { border-color: rgba(221, 63, 26, 0.5); color: #DD3F1A; }

        .retcon-mark {
          background: rgba(42, 63, 95, 0.1);
          padding: 1px 5px;
          border-radius: 2px;
          color: #2A3F5F;
          border-bottom: 1px solid rgba(42, 63, 95, 0.5);
          font-style: italic;
        }
        .cursor-tick {
          display: inline-block;
          width: 5px; height: 0.85em;
          background: #2A3F5F;
          margin-left: 3px;
          vertical-align: text-bottom;
          animation: blink 1s steps(1) infinite;
        }

        .wave-bar { width: 2px; background: currentColor; border-radius: 1px; transform-origin: center; animation: wave-bar 1.1s ease-in-out infinite; }
        .director-breathe { animation: breathe 4.5s ease-in-out infinite; }

        .text-input {
          width: 100%;
          background: transparent;
          border: none;
          outline: none;
          color: #1A1612;
          font-family: 'Fraunces', serif;
          font-size: 14px;
          font-weight: 300;
          font-style: italic;
        }
        .text-input::placeholder { color: #A89886; font-style: italic; }

        .scrollable {
          overflow-y: auto;
          scrollbar-width: thin;
          scrollbar-color: rgba(26, 22, 18, 0.15) transparent;
        }
        .scrollable::-webkit-scrollbar { width: 4px; }
        .scrollable::-webkit-scrollbar-thumb { background: rgba(26, 22, 18, 0.15); border-radius: 999px; }
      `}</style>

      <div className="grain" />

      <header
        style={{
          position: 'sticky',
          top: 0,
          zIndex: 50,
          background: '#FBF7EE',
          borderBottom: '0.5px solid rgba(26, 22, 18, 0.14)',
          padding: '0 24px',
          height: 56,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 18 }}>
          <span
            className="display"
            style={{ fontSize: 19, color: '#1A1612', letterSpacing: '0.005em' }}
          >
            Storyborn
          </span>
          <span className="kr" style={{ color: '#DD3F1A', fontSize: 14 }}>場</span>
          <span className="serif-i" style={{ color: '#6B5E4F', fontSize: 14 }}>
            the hacker monk of Seoul
          </span>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              padding: '4px 12px',
              background: 'rgba(221, 63, 26, 0.08)',
              border: '0.5px solid rgba(221, 63, 26, 0.3)',
              borderRadius: 3,
              marginLeft: 8,
            }}
          >
            <span className="live-dot" />
            <span
              className="mono"
              style={{
                fontSize: 9,
                letterSpacing: '0.22em',
                color: '#DD3F1A',
                fontWeight: 600,
              }}
            >
              ON AIR
            </span>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <span
              className="mono"
              style={{
                fontSize: 9,
                letterSpacing: '0.22em',
                color: '#A89886',
                fontWeight: 500,
              }}
            >
              TAKE
            </span>
            <span className="display" style={{ fontSize: 16, color: '#1A1612' }}>03</span>
          </div>
          <div style={{ width: 0.5, height: 22, background: 'rgba(26, 22, 18, 0.16)' }} />
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <span
              className="mono"
              style={{
                fontSize: 9,
                letterSpacing: '0.22em',
                color: '#A89886',
                fontWeight: 500,
              }}
            >
              TC
            </span>
            <span
              className="mono"
              style={{
                fontSize: 14,
                color: '#1A1612',
                fontWeight: 600,
                letterSpacing: '0.04em',
              }}
            >
              {`00:00:${fmt(time).split(':')[1]}:${String((time * 7) % 30).padStart(2, '0')}`}
            </span>
          </div>
          <div style={{ width: 0.5, height: 22, background: 'rgba(26, 22, 18, 0.16)' }} />
          <div
            style={{
              display: 'flex',
              gap: 4,
              padding: 3,
              background: '#F1EBDC',
              border: '0.5px solid rgba(26, 22, 18, 0.12)',
              borderRadius: 3,
            }}
          >
            {['STUDIO', 'EPISODE', 'SCENE', 'BEAT'].map((v) => (
              <span
                key={v}
                className="mono"
                style={{
                  fontSize: 9,
                  letterSpacing: '0.16em',
                  padding: '5px 10px',
                  borderRadius: 2,
                  cursor: 'pointer',
                  background: v === 'STUDIO' ? '#1A1612' : 'transparent',
                  color: v === 'STUDIO' ? '#F1EBDC' : '#6B5E4F',
                  fontWeight: 600,
                }}
              >
                {v}
              </span>
            ))}
          </div>
        </div>
      </header>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '296px 1fr 296px',
          minHeight: 'calc(100vh - 56px - 88px)',
        }}
      >
        <aside
          className="scrollable"
          style={{
            background: '#FBF7EE',
            borderRight: '0.5px solid rgba(26, 22, 18, 0.14)',
            padding: '24px 22px 32px',
            height: 'calc(100vh - 56px - 88px)',
            position: 'sticky',
            top: 56,
            alignSelf: 'flex-start',
          }}
        >
          <section style={{ marginBottom: 28 }}>
            <div className="section-title">
              <span className="kr-mark">監</span>
              <span className="label">DIRECTOR · MONITOR</span>
              <span className="live-dot meta" />
            </div>

            <div className="director-monitor director-breathe">
              <DirectorAvatar />
              <div
                style={{
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  height: 22,
                  background: 'linear-gradient(180deg, rgba(0,0,0,0.7), transparent)',
                  display: 'flex',
                  alignItems: 'flex-start',
                  justifyContent: 'space-between',
                  padding: '6px 8px',
                  zIndex: 3,
                }}
              >
                <span
                  className="mono"
                  style={{
                    fontSize: 8,
                    letterSpacing: '0.18em',
                    color: '#F1EBDC',
                    fontWeight: 600,
                  }}
                >
                  CAM 01 · GEON
                </span>
                <span
                  className="mono"
                  style={{
                    fontSize: 8,
                    letterSpacing: '0.12em',
                    color: '#DD3F1A',
                    fontWeight: 600,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                  }}
                >
                  <span
                    style={{
                      width: 4,
                      height: 4,
                      borderRadius: 999,
                      background: '#DD3F1A',
                      animation: 'pulse-rec 1.4s ease-in-out infinite',
                    }}
                  />
                  REC
                </span>
              </div>
              <div
                style={{
                  position: 'absolute',
                  bottom: 0,
                  left: 0,
                  right: 0,
                  height: 22,
                  background: 'linear-gradient(0deg, rgba(0,0,0,0.7), transparent)',
                  display: 'flex',
                  alignItems: 'flex-end',
                  justifyContent: 'space-between',
                  padding: '0 8px 6px',
                  zIndex: 3,
                }}
              >
                <span
                  className="mono"
                  style={{ fontSize: 8, letterSpacing: '0.16em', color: '#F1EBDC' }}
                >
                  SPEAKING
                </span>
                <span
                  className="mono"
                  style={{ fontSize: 8, letterSpacing: '0.12em', color: '#F1EBDC' }}
                >
                  {fmt(time)}
                </span>
              </div>
            </div>

            <div
              style={{
                marginTop: 8,
                padding: '8px 10px',
                background: '#F1EBDC',
                border: '0.5px solid rgba(26, 22, 18, 0.1)',
                borderRadius: 3,
                display: 'flex',
                alignItems: 'center',
                gap: 10,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  color: '#DD3F1A',
                  height: 18,
                  flex: 1,
                }}
              >
                {[6, 10, 16, 8, 14, 5, 12, 18, 9, 13, 7, 15, 10, 6].map((h, i) => (
                  <span
                    key={i}
                    className="wave-bar"
                    style={{ height: h, animationDelay: `${i * 0.07}s` }}
                  />
                ))}
              </div>
              <span
                className="mono"
                style={{
                  fontSize: 9,
                  color: '#5A4D3F',
                  letterSpacing: '0.04em',
                  fontWeight: 600,
                }}
              >
                −12 dB
              </span>
            </div>
          </section>

          <section style={{ marginBottom: 28 }}>
            <div className="section-title">
              <span className="kr-mark">音</span>
              <span className="label">AUDIO · 4 CH</span>
              <span className="meta">48k · −18LU</span>
            </div>

            {[
              {
                name: 'YOU',
                sub: 'mic in',
                level: levels.user,
                peak: vuPeak.user,
                color: '#2D8659',
                muted: false,
              },
              {
                name: 'GEON',
                sub: 'director',
                level: levels.director,
                peak: vuPeak.director,
                color: '#DD3F1A',
                muted: false,
                hot: true,
              },
              {
                name: 'KAI',
                sub: 'V.O.',
                level: levels.kai,
                peak: vuPeak.kai,
                color: '#A89886',
                muted: true,
              },
              {
                name: 'SERAPHINA',
                sub: 'whisper',
                level: levels.seraphina,
                peak: vuPeak.seraphina,
                color: '#2A3F5F',
                muted: false,
              },
            ].map((ch, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '8px 0',
                  borderBottom: i < 3 ? '0.5px solid rgba(26, 22, 18, 0.06)' : 'none',
                }}
              >
                <div style={{ width: 64, flexShrink: 0 }}>
                  <div
                    className="mono"
                    style={{
                      fontSize: 10,
                      color: ch.hot ? '#DD3F1A' : '#1A1612',
                      fontWeight: 600,
                      letterSpacing: '0.06em',
                    }}
                  >
                    {ch.name}
                  </div>
                  <div
                    className="mono"
                    style={{
                      fontSize: 8,
                      color: '#A89886',
                      letterSpacing: '0.06em',
                      marginTop: 1,
                    }}
                  >
                    {ch.sub}
                  </div>
                </div>
                <div className="vu-track">
                  <div
                    className="vu-fill"
                    style={{ width: `${(ch.muted ? 0 : ch.level) * 100}%` }}
                  />
                  <div
                    className="vu-peak"
                    style={{ left: `${ch.peak * 100}%`, opacity: ch.muted ? 0 : 0.5 }}
                  />
                </div>
                <button
                  style={{
                    width: 22,
                    height: 22,
                    padding: 0,
                    flexShrink: 0,
                    background: ch.muted ? 'rgba(221, 63, 26, 0.1)' : 'transparent',
                    border: `0.5px solid ${
                      ch.muted ? 'rgba(221, 63, 26, 0.4)' : 'rgba(26, 22, 18, 0.18)'
                    }`,
                    borderRadius: 3,
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    color: ch.muted ? '#DD3F1A' : '#6B5E4F',
                  }}
                >
                  {ch.muted ? <VolumeX size={11} /> : <Volume2 size={11} />}
                </button>
              </div>
            ))}
          </section>

          <section style={{ marginBottom: 28 }}>
            <div className="section-title">
              <span className="kr-mark">組</span>
              <span className="label">CREW · 5 AGENTS</span>
              <span className="meta">3 LIVE</span>
            </div>

            {[
              { name: 'World', state: 'idle', latency: '—', color: '#A89886', live: false },
              {
                name: 'Character',
                state: 'sketching Seraphina',
                latency: '420ms',
                color: '#DD3F1A',
                live: true,
              },
              {
                name: 'Panel',
                state: 'regen panel 03',
                latency: '1.8s',
                color: '#9D7BFF',
                live: true,
              },
              { name: 'Voice', state: 'idle', latency: '—', color: '#A89886', live: false },
              {
                name: 'Canon',
                state: 'committed v12',
                latency: '120ms',
                color: '#2A3F5F',
                live: true,
              },
            ].map((a, i) => (
              <div key={i} className="agent-row">
                <span
                  className={`agent-dot ${a.live ? 'live' : ''}`}
                  style={{ background: a.color, marginLeft: 3 }}
                />
                <div>
                  <div
                    className="serif"
                    style={{
                      fontSize: 13,
                      color: a.live ? '#1A1612' : '#6B5E4F',
                      fontWeight: 400,
                    }}
                  >
                    {a.name}
                  </div>
                  <div
                    className="mono"
                    style={{
                      fontSize: 9,
                      color: a.live ? a.color : '#A89886',
                      letterSpacing: '0.04em',
                      marginTop: 1,
                    }}
                  >
                    {a.state}
                  </div>
                </div>
                <span
                  className="mono"
                  style={{ fontSize: 9, color: '#A89886', letterSpacing: '0.04em' }}
                >
                  {a.latency}
                </span>
              </div>
            ))}
          </section>

          <section style={{ marginBottom: 28 }}>
            <div className="section-title">
              <span className="kr-mark">回</span>
              <span className="label">SESSION · STATS</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0 16px' }}>
              <Stat label="BEATS" value="3 / 8" />
              <Stat label="PANELS" value="5" />
              <Stat label="RETCONS" value="1" highlight />
              <Stat label="WORD CT" value="284" />
              <Stat label="TOKENS" value="14.2K" />
              <Stat label="SESSION" value={fmt(time)} />
            </div>
          </section>

          <section>
            <div className="section-title">
              <span className="kr-mark">鍵</span>
              <span className="label">HOTKEYS</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {[
                { keys: ['⌘', 'M'], label: 'toggle mic' },
                { keys: ['⌘', '↵'], label: 'next beat' },
                { keys: ['⌘', 'Z'], label: 'undo retcon' },
                { keys: ['⌘', 'B'], label: 'branch' },
                { keys: ['⌘', 'E'], label: 'export episode' },
                { keys: ['␣'], label: 'play / pause' },
              ].map((k, i) => (
                <div
                  key={i}
                  style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12 }}
                >
                  <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                    {k.keys.map((key, j) => (
                      <span key={j} className="kbd">
                        {key}
                      </span>
                    ))}
                  </div>
                  <span className="serif-i" style={{ color: '#5A4D3F', fontSize: 12 }}>
                    {k.label}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </aside>

        <main
          style={{
            padding: '48px 56px 60px',
            maxWidth: 920,
            justifySelf: 'center',
            width: '100%',
          }}
        >
          <div
            style={{
              marginBottom: 56,
              opacity: mounted ? 1 : 0,
              transition: 'opacity 0.7s ease',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, marginBottom: 16 }}>
              <span className="kr" style={{ color: '#DD3F1A', fontSize: 20 }}>第二場</span>
              <span
                className="mono"
                style={{
                  fontSize: 10,
                  letterSpacing: '0.22em',
                  color: '#A89886',
                  fontWeight: 600,
                }}
              >
                SCENE 02 · 3 / 8 BEATS
              </span>
            </div>
            <h1
              className="display"
              style={{
                fontSize: 64,
                fontWeight: 400,
                margin: 0,
                lineHeight: 1.04,
                letterSpacing: '-0.02em',
                color: '#1A1612',
              }}
            >
              The confession.
            </h1>
            <p
              className="serif-i"
              style={{
                fontSize: 16,
                color: '#6B5E4F',
                marginTop: 16,
                maxWidth: 560,
                lineHeight: 1.55,
                fontWeight: 300,
              }}
            >
              Three beats in. The prince has come home. Someone is waiting for him in the rain —
              but who, exactly, just changed.
            </p>
          </div>

          {(
            [
              {
                n: '01',
                ts: '0:12',
                state: 'rendered',
                heading: 'EXT. SEOUL ROOFTOP — 4 A.M.',
                action:
                  'KAI stands at the edge, hood drawn. Below him the city burns electric. He has not been home in seven years.',
                char: 'KAI',
                sub: '(internal)',
                dialogue: 'They built temples to the men who killed me.',
                panel: <PanelRooftop />,
                canon: ['character · Kai', 'location · Gangnam crown', 'tone · austere'],
              },
              {
                n: '02',
                ts: '0:31',
                state: 'rendered',
                heading: 'INT. UNDERGROUND SHRINE — DAWN',
                action:
                  'JIRO meditates before a server-shrine, lanterns burning. He does not turn around when Kai enters.',
                char: 'JIRO',
                sub: '',
                dialogue: 'The crown was a prison. The code is a prayer.',
                panel: <PanelShrine />,
                canon: ['character · Jiro', 'faction · The Code Order'],
              },
              {
                n: '03',
                ts: '0:51',
                state: 'regen',
                revised: true,
                heading: 'EXT. NEON ALLEY — RAIN — NIGHT',
                action: (
                  <>
                    Across the alley, a figure in a black hood watches him.{' '}
                    <span className="retcon-mark">His sister.</span>
                    <span className="cursor-tick" />
                  </>
                ),
                char: 'SERAPHINA',
                sub: '(whisper)',
                dialogue: "Brother. You shouldn’t have come back.",
                panel: <PanelRetcon />,
              },
            ] as Array<{
              n: string;
              ts: string;
              state: string;
              heading: string;
              action: React.ReactNode;
              char: string;
              sub: string;
              dialogue: string;
              panel: React.ReactNode;
              canon?: string[];
              revised?: boolean;
            }>
          ).map((b, i) => (
            <article
              key={i}
              style={{
                marginBottom: i === 2 ? 24 : 64,
                opacity: 0,
                animation: `fade-up 0.7s cubic-bezier(0.2, 0.8, 0.2, 1) ${0.1 + i * 0.15}s forwards`,
              }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'baseline',
                  justifyContent: 'space-between',
                  marginBottom: 16,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 12 }}>
                  <span
                    className="mono"
                    style={{
                      fontSize: 11,
                      letterSpacing: '0.22em',
                      color: '#5A4D3F',
                      fontWeight: 600,
                    }}
                  >
                    {b.heading}
                  </span>
                  {b.revised && (
                    <span
                      className="mono"
                      style={{
                        fontSize: 8,
                        letterSpacing: '0.18em',
                        padding: '3px 9px',
                        background: 'rgba(42, 63, 95, 0.1)',
                        color: '#2A3F5F',
                        border: '0.5px solid rgba(42, 63, 95, 0.3)',
                        borderRadius: 999,
                        fontWeight: 600,
                      }}
                    >
                      REVISED
                    </span>
                  )}
                </div>
                <span
                  className="mono"
                  style={{
                    fontSize: 10,
                    color: '#A89886',
                    letterSpacing: '0.1em',
                    fontWeight: 500,
                  }}
                >
                  BEAT {b.n} · {b.ts}
                </span>
              </div>

              <div
                style={{ position: 'relative' }}
                onMouseEnter={() => setHover(i)}
                onMouseLeave={() => setHover(null)}
              >
                <div
                  className={`panel-frame-light ${
                    b.state === 'regen' ? 'regen panel-shimmer scan-line' : ''
                  }`}
                >
                  {b.panel}
                  {b.state === 'regen' && (
                    <div
                      style={{
                        position: 'absolute',
                        top: 14,
                        right: 14,
                        zIndex: 6,
                        display: 'flex',
                        alignItems: 'center',
                        gap: 6,
                        padding: '5px 11px',
                        background: 'rgba(11, 9, 8, 0.7)',
                        backdropFilter: 'blur(12px)',
                        border: '0.5px solid rgba(157, 123, 255, 0.5)',
                        borderRadius: 999,
                      }}
                    >
                      <span
                        className="agent-dot live"
                        style={{ background: '#9D7BFF', width: 5, height: 5 }}
                      />
                      <span
                        className="mono"
                        style={{
                          fontSize: 9,
                          letterSpacing: '0.2em',
                          color: '#D4C5FF',
                          fontWeight: 600,
                        }}
                      >
                        REGENERATING
                      </span>
                    </div>
                  )}
                  <div
                    style={{
                      position: 'absolute',
                      bottom: 14,
                      left: 16,
                      zIndex: 4,
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: 9,
                      letterSpacing: '0.22em',
                      color: 'rgba(241, 235, 220, 0.55)',
                      fontWeight: 500,
                    }}
                  >
                    PNL · {b.n}
                  </div>
                </div>

                {hover === i && b.state !== 'regen' && (
                  <div
                    style={{
                      position: 'absolute',
                      bottom: 14,
                      right: 14,
                      zIndex: 6,
                      display: 'flex',
                      gap: 6,
                      animation: 'fade-up 0.25s ease forwards',
                    }}
                  >
                    <button className="pill-action">
                      <RotateCcw size={11} /> regenerate
                    </button>
                    <button className="pill-action">
                      <ImageIcon size={11} /> reference
                    </button>
                    <button className="pill-action">
                      <Sparkles size={11} /> branch
                    </button>
                  </div>
                )}
              </div>

              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 220px',
                  gap: 48,
                  marginTop: 28,
                }}
              >
                <div>
                  <p
                    className="serif"
                    style={{
                      fontSize: 17,
                      lineHeight: 1.65,
                      color: '#1A1612',
                      margin: 0,
                      fontWeight: 400,
                    }}
                  >
                    {b.action}
                  </p>
                  {b.dialogue && (
                    <div
                      style={{
                        marginTop: 22,
                        paddingLeft: 22,
                        borderLeft: `2px solid ${
                          b.state === 'regen'
                            ? 'rgba(42, 63, 95, 0.4)'
                            : 'rgba(221, 63, 26, 0.35)'
                        }`,
                      }}
                    >
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'baseline',
                          gap: 10,
                          marginBottom: 6,
                        }}
                      >
                        <span
                          className="mono"
                          style={{
                            fontSize: 11,
                            letterSpacing: '0.22em',
                            color: '#1A1612',
                            fontWeight: 600,
                          }}
                        >
                          {b.char}
                        </span>
                        {b.sub && (
                          <span
                            className="serif-i"
                            style={{ fontSize: 12, color: '#A89886' }}
                          >
                            {b.sub}
                          </span>
                        )}
                      </div>
                      <p
                        className="serif-i"
                        style={{
                          fontSize: 17,
                          color: '#1A1612',
                          margin: 0,
                          lineHeight: 1.55,
                          fontWeight: 300,
                        }}
                      >
                        {`“${b.dialogue}”`}
                      </p>
                    </div>
                  )}
                </div>

                <div style={{ paddingTop: 4 }}>
                  {b.canon && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                      <span
                        className="mono"
                        style={{
                          fontSize: 9,
                          letterSpacing: '0.22em',
                          color: '#A89886',
                          marginBottom: 4,
                          fontWeight: 600,
                        }}
                      >
                        ESTABLISHES
                      </span>
                      {b.canon.map((c, j) => (
                        <span
                          key={j}
                          className="serif-i"
                          style={{ fontSize: 13, color: '#6B5E4F', lineHeight: 1.4 }}
                        >
                          <span style={{ color: '#C2B5A1', marginRight: 6 }}>+</span>
                          {c}
                        </span>
                      ))}
                    </div>
                  )}
                  {b.state === 'regen' && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                      <span
                        className="mono"
                        style={{
                          fontSize: 9,
                          letterSpacing: '0.22em',
                          color: '#2A3F5F',
                          fontWeight: 600,
                        }}
                      >
                        SYNCING
                      </span>
                      <span
                        className="serif-i"
                        style={{
                          fontSize: 13,
                          color: '#2A3F5F',
                          lineHeight: 1.4,
                          fontWeight: 300,
                        }}
                      >
                        propagating retcon to panel 03, panel 07, and Seraphina&rsquo;s character
                        card.
                      </span>
                    </div>
                  )}
                </div>
              </div>

              {b.state === 'regen' && (
                <div
                  style={{
                    marginTop: 36,
                    padding: '24px 28px',
                    background:
                      'linear-gradient(135deg, rgba(42, 63, 95, 0.06), rgba(42, 63, 95, 0.02))',
                    border: '0.5px solid rgba(42, 63, 95, 0.22)',
                    borderLeft: '2px solid #2A3F5F',
                    borderRadius: 3,
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 10,
                      marginBottom: 16,
                    }}
                  >
                    <Sparkles size={13} color="#2A3F5F" />
                    <span
                      className="mono"
                      style={{
                        fontSize: 10,
                        letterSpacing: '0.22em',
                        color: '#2A3F5F',
                        fontWeight: 600,
                      }}
                    >
                      CANON RETCON · 0:51
                    </span>
                    <span style={{ flex: 1 }} />
                    <span className="serif-i" style={{ fontSize: 12, color: '#A89886' }}>
                      by you, just now
                    </span>
                  </div>
                  <div
                    className="display"
                    style={{
                      fontSize: 22,
                      color: '#1A1612',
                      lineHeight: 1.3,
                      marginBottom: 16,
                      fontWeight: 400,
                    }}
                  >
                    <span
                      style={{
                        textDecoration: 'line-through',
                        opacity: 0.4,
                        marginRight: 12,
                        color: '#6B5E4F',
                      }}
                    >
                      Seraphina · unknown villain
                    </span>
                    <span style={{ color: '#A89886', margin: '0 4px' }}>→</span>
                    <span style={{ fontStyle: 'italic', color: '#2A3F5F' }}>
                      sister of the prince
                    </span>
                  </div>
                  <div
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: 14,
                      flexWrap: 'wrap',
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: 10,
                      letterSpacing: '0.1em',
                      color: '#2A3F5F',
                    }}
                  >
                    <span style={{ color: '#A89886' }}>PROPAGATING TO</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <RotateCcw size={10} style={{ animation: 'spin-slow 3s linear infinite' }} />{' '}
                      PANEL 03
                    </span>
                    <span style={{ color: '#C2B5A1' }}>·</span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <RotateCcw size={10} style={{ animation: 'spin-slow 3s linear infinite' }} />{' '}
                      PANEL 07
                    </span>
                    <span style={{ color: '#C2B5A1' }}>·</span>
                    <span>CAST · SERAPHINA</span>
                    <span style={{ color: '#C2B5A1' }}>·</span>
                    <span>RELATIONSHIP GRAPH</span>
                  </div>
                </div>
              )}
            </article>
          ))}

          <div
            style={{
              marginTop: 24,
              paddingTop: 32,
              borderTop: '0.5px solid rgba(26, 22, 18, 0.12)',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: 16,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Plus size={14} color="#5A4D3F" />
                <span
                  className="mono"
                  style={{
                    fontSize: 10,
                    letterSpacing: '0.22em',
                    color: '#5A4D3F',
                    fontWeight: 600,
                  }}
                >
                  NEXT BEAT
                </span>
              </div>
              <span
                className="mono"
                style={{ fontSize: 10, color: '#A89886', letterSpacing: '0.1em' }}
              >
                ⌘↵ or speak
              </span>
            </div>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <button className="next-chip primary">Continue naturally</button>
              <button className="next-chip">Add a twist</button>
              <button className="next-chip">Cut to flashback</button>
              <button className="next-chip">Cliffhanger</button>
            </div>
          </div>
        </main>

        <aside
          className="scrollable"
          style={{
            background: '#FBF7EE',
            borderLeft: '0.5px solid rgba(26, 22, 18, 0.14)',
            padding: '24px 22px 32px',
            height: 'calc(100vh - 56px - 88px)',
            position: 'sticky',
            top: 56,
            alignSelf: 'flex-start',
          }}
        >
          <section style={{ marginBottom: 28 }}>
            <div className="section-title">
              <span className="kr-mark">人</span>
              <span className="label">CAST · 4</span>
            </div>
            {[
              { n: '01', name: 'Kai', role: 'hero · failed prince', tone: '#DD3F1A' },
              { n: '02', name: 'Jiro', role: 'mentor · code monk', tone: '#5A4D3F' },
              {
                n: '03',
                name: 'Seraphina',
                role: 'sister · villain',
                tone: '#2A3F5F',
                updated: true,
              },
              { n: '04', name: 'Hyperion', role: 'commander', tone: '#5A4D3F' },
            ].map((c, i) => (
              <div key={i} className="cast-row">
                <span
                  className="mono"
                  style={{
                    fontSize: 9,
                    color: '#A89886',
                    letterSpacing: '0.1em',
                    fontWeight: 600,
                  }}
                >
                  {c.n}
                </span>
                <div>
                  <div
                    className="serif"
                    style={{
                      fontSize: 15,
                      color: '#1A1612',
                      fontWeight: 400,
                      marginBottom: 2,
                    }}
                  >
                    {c.name}
                    {c.updated && (
                      <span
                        style={{
                          marginLeft: 8,
                          fontSize: 8,
                          color: '#2A3F5F',
                          letterSpacing: '0.2em',
                          fontFamily: "'JetBrains Mono', monospace",
                          verticalAlign: 'middle',
                          fontWeight: 600,
                        }}
                      >
                        UPD
                      </span>
                    )}
                  </div>
                  <div
                    className="serif-i"
                    style={{ fontSize: 12, color: c.tone, fontWeight: 300 }}
                  >
                    {c.role}
                  </div>
                </div>
                <ChevronRight size={12} color="#C2B5A1" />
              </div>
            ))}
          </section>

          <section style={{ marginBottom: 28 }}>
            <div className="section-title">
              <span className="kr-mark">典</span>
              <span className="label">CANON · v12</span>
              <span className="meta">12 EVENTS</span>
            </div>
            {[
              {
                v: 'v12',
                txt: 'Seraphina is the sister of the prince',
                new: true,
                ts: 'just now',
              },
              { v: 'v11', txt: 'Underground Code Order revealed', new: false, ts: '2m ago' },
              { v: 'v10', txt: 'Kai exiled seven years ago', new: false, ts: '4m ago' },
              { v: 'v09', txt: 'Future Seoul, post-collapse', new: false, ts: '7m ago' },
            ].map((e, i) => (
              <div key={i} className="canon-row">
                <span
                  className="mono"
                  style={{
                    fontSize: 9,
                    color: e.new ? '#2A3F5F' : '#A89886',
                    letterSpacing: '0.1em',
                    fontWeight: 600,
                    marginTop: 3,
                  }}
                >
                  {e.v}
                </span>
                <div style={{ flex: 1 }}>
                  <div
                    className="serif"
                    style={{
                      fontSize: 13,
                      color: e.new ? '#1A1612' : '#6B5E4F',
                      lineHeight: 1.4,
                      fontWeight: e.new ? 400 : 300,
                      fontStyle: e.new ? 'normal' : 'italic',
                    }}
                  >
                    {e.txt}
                  </div>
                  <div
                    className="mono"
                    style={{
                      fontSize: 9,
                      color: '#A89886',
                      marginTop: 3,
                      letterSpacing: '0.04em',
                    }}
                  >
                    {e.ts}
                  </div>
                </div>
              </div>
            ))}
          </section>

          <section style={{ marginBottom: 28 }}>
            <div className="section-title">
              <span className="kr-mark">画</span>
              <span className="label">REFS · 3 ATTACHED</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 6 }}>
              {[{ bg: '#1A0E20' }, { bg: '#2A1A40' }, { bg: '#1A1230' }].map((r, i) => (
                <div
                  key={i}
                  style={{
                    aspectRatio: '1',
                    background: r.bg,
                    borderRadius: 2,
                    border: '0.5px solid rgba(26, 22, 18, 0.12)',
                    cursor: 'pointer',
                    position: 'relative',
                    overflow: 'hidden',
                  }}
                >
                  <div
                    style={{
                      position: 'absolute',
                      bottom: 4,
                      left: 5,
                      fontSize: 8,
                      color: 'rgba(255,255,255,0.7)',
                      fontFamily: "'JetBrains Mono', monospace",
                      letterSpacing: '0.1em',
                    }}
                  >
                    R{String(i + 1).padStart(2, '0')}
                  </div>
                </div>
              ))}
              <div
                style={{
                  aspectRatio: '1',
                  background: '#F1EBDC',
                  border: '0.5px dashed rgba(26, 22, 18, 0.2)',
                  borderRadius: 2,
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#A89886',
                }}
              >
                <Plus size={14} />
              </div>
            </div>
          </section>

          <section style={{ marginBottom: 28 }}>
            <div className="section-title">
              <span className="kr-mark">映</span>
              <span className="label">TRAILER</span>
            </div>
            <div
              style={{
                padding: '14px 16px',
                border: '0.5px dashed rgba(26, 22, 18, 0.16)',
                borderRadius: 3,
                display: 'flex',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <Film size={16} color="#A89886" />
              <div style={{ flex: 1 }}>
                <div
                  className="serif-i"
                  style={{ fontSize: 12, color: '#5A4D3F', fontWeight: 300 }}
                >
                  not yet rendered
                </div>
                <div
                  className="mono"
                  style={{
                    fontSize: 9,
                    color: '#A89886',
                    letterSpacing: '0.06em',
                    marginTop: 2,
                  }}
                >
                  VIDU2 · 8 BEATS
                </div>
              </div>
              <button className="pill-action">render</button>
            </div>
          </section>

          <section>
            <button
              style={{
                width: '100%',
                padding: '14px 16px',
                background: '#1A1612',
                color: '#F1EBDC',
                border: 'none',
                borderRadius: 3,
                fontFamily: "'Geist', sans-serif",
                fontSize: 13,
                fontWeight: 500,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                transition: 'all 0.2s ease',
              }}
            >
              <span>Export episode</span>
              <ChevronRight size={14} />
            </button>
            <div
              className="mono"
              style={{
                fontSize: 9,
                color: '#A89886',
                letterSpacing: '0.12em',
                marginTop: 8,
                textAlign: 'center',
              }}
            >
              SHARE CARD · MP4 · JSON
            </div>
          </section>
        </aside>
      </div>

      <div
        style={{
          position: 'sticky',
          bottom: 0,
          zIndex: 40,
          background: '#FBF7EE',
          borderTop: '0.5px solid rgba(26, 22, 18, 0.14)',
          padding: '16px 24px',
          height: 88,
          display: 'flex',
          alignItems: 'center',
          gap: 24,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexShrink: 0 }}>
          <div
            className="director-breathe"
            style={{
              width: 44,
              height: 44,
              borderRadius: '50%',
              background: 'radial-gradient(circle at 35% 35%, #3A2A48 0%, #15101E 100%)',
              border: '0.5px solid rgba(42, 63, 95, 0.35)',
              position: 'relative',
              overflow: 'hidden',
              flexShrink: 0,
              boxShadow: '0 0 18px rgba(42, 63, 95, 0.16)',
            }}
          >
            <DirectorAvatarSmall />
            <div
              style={{
                position: 'absolute',
                top: 4,
                right: 4,
                width: 5,
                height: 5,
                borderRadius: 999,
                background: '#DD3F1A',
                boxShadow: '0 0 6px #DD3F1A',
                animation: 'pulse-rec 1.4s ease-in-out infinite',
              }}
            />
          </div>
          <div>
            <div
              className="mono"
              style={{
                fontSize: 9,
                letterSpacing: '0.22em',
                color: '#2A3F5F',
                fontWeight: 600,
                marginBottom: 3,
              }}
            >
              TALKBACK · DIRECTOR
            </div>
            <div
              className="serif-i"
              style={{ fontSize: 13, color: '#1A1612', fontWeight: 300 }}
            >
              {`“oh, that’s a beautiful twist…”`}
            </div>
          </div>
        </div>

        <div
          style={{
            width: 0.5,
            height: 48,
            background: 'rgba(26, 22, 18, 0.14)',
            flexShrink: 0,
          }}
        />

        <div style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 16 }}>
          <input
            className="text-input"
            type="text"
            placeholder="speak, or type a direction…"
            value={text}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setText(e.target.value)}
            style={{ flex: 1 }}
          />
          <button
            style={{
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              color: text ? '#DD3F1A' : '#A89886',
              display: 'flex',
              alignItems: 'center',
              gap: 6,
              fontFamily: "'JetBrains Mono', monospace",
              fontSize: 10,
              letterSpacing: '0.18em',
              fontWeight: 600,
              padding: 0,
            }}
          >
            <Send size={14} /> SEND
          </button>
        </div>

        <div
          style={{
            width: 0.5,
            height: 48,
            background: 'rgba(26, 22, 18, 0.14)',
            flexShrink: 0,
          }}
        />

        <div style={{ display: 'flex', alignItems: 'center', gap: 14, flexShrink: 0 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 3,
              height: 28,
              color: listening ? '#2A3F5F' : '#DD3F1A',
            }}
          >
            {[6, 16, 22, 12, 24, 8, 18, 10, 14].map((h, i) => (
              <span
                key={i}
                className="wave-bar"
                style={{ height: h, animationDelay: `${i * 0.08}s` }}
              />
            ))}
          </div>
          <button
            onClick={() => setListening((l) => !l)}
            style={{
              width: 56,
              height: 56,
              borderRadius: 999,
              background: listening ? '#2A3F5F' : '#DD3F1A',
              border: 'none',
              cursor: 'pointer',
              color: '#F1EBDC',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: listening
                ? '0 12px 28px -8px rgba(42, 63, 95, 0.45), 0 0 0 1px rgba(42, 63, 95, 0.3)'
                : '0 12px 28px -8px rgba(221, 63, 26, 0.45), 0 0 0 1px rgba(221, 63, 26, 0.3)',
              transition: 'all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)',
            }}
          >
            <Mic size={20} strokeWidth={2.4} />
          </button>
        </div>
      </div>
    </div>
  );
}

function Stat({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  return (
    <div className="stat-cell">
      <div className="label">{label}</div>
      <div className="value" style={{ color: highlight ? '#2A3F5F' : '#1A1612' }}>
        {value}
      </div>
    </div>
  );
}

function DirectorAvatar() {
  return (
    <svg
      viewBox="0 0 240 180"
      preserveAspectRatio="xMidYMid slice"
      style={{ width: '100%', height: '100%', display: 'block' }}
    >
      <defs>
        <radialGradient id="dirBg" cx="50%" cy="40%">
          <stop offset="0%" stopColor="#3A2A48" />
          <stop offset="100%" stopColor="#0A0810" />
        </radialGradient>
        <linearGradient id="dirRim" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="#9D7BFF" stopOpacity="0" />
          <stop offset="100%" stopColor="#9D7BFF" stopOpacity="0.5" />
        </linearGradient>
      </defs>
      <rect width="240" height="180" fill="url(#dirBg)" />
      <ellipse cx="120" cy="160" rx="90" ry="40" fill="#0A0810" />
      <path
        d="M 60 180 L 60 100 Q 60 60 120 60 Q 180 60 180 100 L 180 180 Z"
        fill="#0A0810"
      />
      <ellipse cx="120" cy="80" rx="30" ry="36" fill="#150F20" />
      <ellipse cx="120" cy="76" rx="22" ry="26" fill="#1F1530" />
      <circle cx="111" cy="74" r="1.5" fill="#9D7BFF" />
      <circle cx="129" cy="74" r="1.5" fill="#9D7BFF" />
      <path
        d="M 110 92 Q 120 95 130 92"
        stroke="#9D7BFF"
        strokeWidth="0.8"
        fill="none"
        opacity="0.7"
      />
      <rect x="0" y="0" width="240" height="180" fill="url(#dirRim)" opacity="0.4" />
    </svg>
  );
}

function DirectorAvatarSmall() {
  return (
    <svg viewBox="0 0 44 44" style={{ width: '100%', height: '100%' }}>
      <circle cx="22" cy="22" r="22" fill="#15101E" />
      <ellipse cx="22" cy="36" rx="13" ry="8" fill="#0B0810" />
      <circle cx="22" cy="20" r="8" fill="#0B0810" />
      <circle cx="19.5" cy="19" r="0.9" fill="#9D7BFF" />
      <circle cx="24.5" cy="19" r="0.9" fill="#9D7BFF" />
    </svg>
  );
}

function PanelRooftop() {
  return (
    <svg
      viewBox="0 0 1600 1000"
      preserveAspectRatio="xMidYMid slice"
      style={{ display: 'block', width: '100%', height: '100%' }}
    >
      <defs>
        <linearGradient id="sky2" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#1A0E20" />
          <stop offset="55%" stopColor="#2A1828" />
          <stop offset="100%" stopColor="#3A2418" />
        </linearGradient>
        <radialGradient id="cityGlow2" cx="50%" cy="100%">
          <stop offset="0%" stopColor="#FF7A2B" stopOpacity="0.45" />
          <stop offset="60%" stopColor="#FF7A2B" stopOpacity="0.05" />
          <stop offset="100%" stopColor="#FF7A2B" stopOpacity="0" />
        </radialGradient>
        <linearGradient id="rim2" x1="1" x2="0" y1="0" y2="0">
          <stop offset="0%" stopColor="#FF7A2B" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#FF7A2B" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="1600" height="1000" fill="url(#sky2)" />
      <rect y="600" width="1600" height="400" fill="url(#cityGlow2)" />
      <polygon
        points="0,720 80,720 80,580 140,580 140,640 220,640 220,560 300,560 300,620 380,620 380,540 470,540 470,610 560,610 560,520 660,520 660,600 760,600 760,560 860,560 860,520 960,520 960,600 1060,600 1060,540 1160,540 1160,620 1260,620 1260,560 1360,560 1360,620 1460,620 1460,580 1600,580 1600,1000 0,1000"
        fill="#0E0815"
      />
      <polygon
        points="0,820 120,820 120,700 240,700 240,750 360,750 360,680 480,680 480,740 600,740 600,720 720,720 720,690 840,690 840,750 960,750 960,710 1080,710 1080,740 1200,740 1200,700 1320,700 1320,760 1440,760 1440,730 1600,730 1600,1000 0,1000"
        fill="#06030C"
      />
      {(
        [
          [110, 750, 2],
          [170, 690, 1.5],
          [240, 800, 2],
          [330, 720, 1.5],
          [400, 820, 2],
          [480, 710, 1.5],
          [560, 790, 2],
          [640, 750, 1.5],
          [720, 800, 2],
          [820, 720, 1.5],
          [900, 790, 2],
          [980, 740, 1.5],
          [1080, 820, 2],
          [1160, 750, 1.5],
          [1240, 800, 2],
          [1320, 730, 1.5],
          [1420, 810, 2],
          [1500, 760, 1.5],
        ] as Array<[number, number, number]>
      ).map(([x, y, r], i) => (
        <circle
          key={i}
          cx={x}
          cy={y}
          r={r}
          fill="#FFD09C"
          opacity={0.6 + (i % 3) * 0.1}
        />
      ))}
      <rect y="850" width="1600" height="150" fill="#020106" />
      <rect x="0" y="840" width="1600" height="14" fill="#0A0610" />
      <g transform="translate(620, 480)">
        <rect x="-20" y="-10" width="280" height="380" fill="url(#rim2)" opacity="0.4" />
        <path
          d="M 60 380 L 60 200 Q 60 130 130 130 Q 200 130 200 200 L 200 380 Z"
          fill="#020106"
        />
        <path
          d="M 50 220 Q 50 100 130 80 Q 210 100 210 220 Q 200 200 175 195 L 175 230 L 85 230 L 85 195 Q 60 200 50 220 Z"
          fill="#020106"
        />
        <ellipse cx="130" cy="170" rx="38" ry="44" fill="#08040E" />
        <ellipse cx="130" cy="178" rx="22" ry="26" fill="#1A0F18" />
        <path
          d="M 200 380 L 200 200 Q 200 130 170 105"
          stroke="#FF7A2B"
          strokeWidth="1.5"
          fill="none"
          opacity="0.55"
        />
      </g>
    </svg>
  );
}

function PanelShrine() {
  const lights: React.ReactNode[] = [];
  const xs = [240, 500, 760, 1020, 1280];
  const ys = [180, 260, 340, 420, 500, 600, 700];
  xs.forEach((x, ix) =>
    ys.forEach((y, iy) => {
      if ((ix + iy) % 2 === 0 || iy < 5) {
        lights.push(
          <circle
            key={`l${ix}-${iy}`}
            cx={x + (iy % 2) * 12 - 6}
            cy={y - (ix % 2) * 8}
            r={4 + ((ix + iy) % 3)}
            fill="#FF7A2B"
            opacity={0.55 + ((ix + iy) % 4) * 0.1}
          />
        );
        lights.push(
          <circle
            key={`g${ix}-${iy}`}
            cx={x + (iy % 2) * 12 - 6}
            cy={y - (ix % 2) * 8}
            r={12 + ((ix + iy) % 3) * 2}
            fill="#FF7A2B"
            opacity={0.06}
          />
        );
      }
    })
  );
  return (
    <svg
      viewBox="0 0 1600 1000"
      preserveAspectRatio="xMidYMid slice"
      style={{ display: 'block', width: '100%', height: '100%' }}
    >
      <defs>
        <radialGradient id="shrineGlow2" cx="50%" cy="60%">
          <stop offset="0%" stopColor="#FF7A2B" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#FF7A2B" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="1600" height="1000" fill="#06030C" />
      <rect width="1600" height="1000" fill="url(#shrineGlow2)" />
      <rect y="800" width="1600" height="200" fill="#0E0815" />
      {[140, 400, 660, 920, 1180, 1440].map((x, i) => (
        <g key={i}>
          <rect
            x={x - 80}
            y="100"
            width="160"
            height="720"
            fill="#0E0815"
            stroke="#1A0F1F"
            strokeWidth="1"
          />
          <rect x={x - 80} y="100" width="160" height="40" fill="#1A0F1F" />
          <rect x={x - 80} y="780" width="160" height="40" fill="#1A0F1F" />
        </g>
      ))}
      {lights}
      <g transform="translate(700, 720)">
        <ellipse cx="100" cy="160" rx="180" ry="36" fill="#000" opacity="0.85" />
        <path d="M 30 130 Q 100 50 170 130 L 175 165 Q 100 175 25 165 Z" fill="#000" />
        <ellipse cx="100" cy="80" rx="38" ry="44" fill="#000" />
        <ellipse cx="100" cy="76" rx="22" ry="26" fill="#0A0610" />
      </g>
      <ellipse cx="800" cy="900" rx="700" ry="50" fill="#FF7A2B" opacity="0.05" />
    </svg>
  );
}

function PanelRetcon() {
  return (
    <svg
      viewBox="0 0 1600 1000"
      preserveAspectRatio="xMidYMid slice"
      style={{ display: 'block', width: '100%', height: '100%' }}
    >
      <defs>
        <linearGradient id="violetSky2" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#1A1230" />
          <stop offset="100%" stopColor="#2A1A40" />
        </linearGradient>
        <linearGradient id="rimVio2" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="#9D7BFF" stopOpacity="0.6" />
          <stop offset="100%" stopColor="#9D7BFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect width="1600" height="1000" fill="url(#violetSky2)" />
      <rect width="1600" height="1000" fill="#9D7BFF" opacity="0.05" />
      {[120, 300, 480, 660, 840, 1020, 1200, 1380].map((x, i) => (
        <line
          key={i}
          x1={x}
          y1="-20"
          x2={x - 40}
          y2="200"
          stroke="#9D7BFF"
          strokeWidth="0.8"
          opacity="0.18"
        />
      ))}
      <polygon points="0,300 480,400 480,1000 0,1000" fill="#0A0612" />
      <polygon points="1600,300 1120,400 1120,1000 1600,1000" fill="#0A0612" />
      <rect y="850" width="1600" height="150" fill="#06030C" />
      <ellipse cx="800" cy="920" rx="700" ry="20" fill="#9D7BFF" opacity="0.1" />
      <g transform="translate(440, 480)" opacity="0.55">
        <rect x="-20" y="-10" width="200" height="380" fill="url(#rimVio2)" opacity="0.3" />
        <path
          d="M 50 380 L 50 180 Q 50 110 110 110 Q 170 110 170 180 L 170 380 Z"
          fill="#000"
        />
        <path
          d="M 40 200 Q 40 90 110 60 Q 180 90 180 200 Q 165 175 145 170 L 145 210 L 75 210 L 75 170 Q 55 175 40 200 Z"
          fill="#000"
        />
        <ellipse cx="110" cy="150" rx="30" ry="36" fill="#08040E" />
      </g>
      <g transform="translate(960, 420)">
        <path
          d="M 60 440 L 60 220 Q 60 140 140 140 Q 220 140 220 220 L 220 440 Z"
          fill="#000"
        />
        <path
          d="M 50 240 Q 50 110 140 80 Q 230 110 230 240 Q 215 215 195 210 L 195 250 L 85 250 L 85 210 Q 65 215 50 240 Z"
          fill="#000"
        />
        <ellipse cx="140" cy="190" rx="36" ry="42" fill="#08040E" />
        <circle cx="148" cy="186" r="2" fill="#9D7BFF" opacity="0.85" />
        <path
          d="M 60 440 L 60 220 Q 60 140 100 110"
          stroke="#9D7BFF"
          strokeWidth="1.2"
          fill="none"
          opacity="0.7"
        />
      </g>
      <g fill="#9D7BFF" opacity="0.4">
        <rect x="40" y="40" width="20" height="1.5" />
        <rect x="40" y="40" width="1.5" height="20" />
        <rect x="1540" y="40" width="20" height="1.5" />
        <rect x="1558.5" y="40" width="1.5" height="20" />
        <rect x="40" y="958.5" width="20" height="1.5" />
        <rect x="40" y="940" width="1.5" height="20" />
        <rect x="1540" y="958.5" width="20" height="1.5" />
        <rect x="1558.5" y="940" width="1.5" height="20" />
      </g>
    </svg>
  );
}
