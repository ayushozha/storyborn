'use client';

import { useState, useEffect } from 'react';
import {
  Mic,
  Sparkles,
  RotateCcw,
  Plus,
  ImagePlus,
  Wifi,
  BatteryFull,
  Signal,
} from 'lucide-react';

export default function StorybornIOSLanding() {
  const [, setMounted] = useState(false);
  const [listening, setListening] = useState(false);
  const [time, setTime] = useState(51);

  useEffect(() => {
    const t = setTimeout(() => setMounted(true), 80);
    const i = setInterval(() => setTime((s) => s + 1), 1000);
    return () => {
      clearTimeout(t);
      clearInterval(i);
    };
  }, []);

  const fmt = (s: number) =>
    `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

  return (
    <div
      style={{
        minHeight: '100vh',
        background: 'linear-gradient(135deg, #FFE8CC 0%, #FAE0C0 35%, #F4D6B0 100%)',
        padding: '64px 24px 80px',
        fontFamily: "'Geist', system-ui, sans-serif",
        position: 'relative',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Fraunces:opsz,wght@9..144,300;9..144,400;9..144,500&family=Geist:wght@300;400;500;600&family=JetBrains+Mono:wght@400;500&family=Noto+Serif+KR:wght@400;500&display=swap');

        * { box-sizing: border-box; -webkit-font-smoothing: antialiased; }

        @keyframes breathe { 0%, 100% { transform: scale(1); } 50% { transform: scale(1.04); } }
        @keyframes pulse-soft { 0%, 100% { opacity: 1; } 50% { opacity: 0.55; } }
        @keyframes shimmer-vio { 0% { transform: translateX(-110%) skewX(-14deg); } 100% { transform: translateX(220%) skewX(-14deg); } }
        @keyframes wave-bar { 0%, 100% { transform: scaleY(0.3); } 50% { transform: scaleY(1); } }
        @keyframes blink { 0%, 49% { opacity: 1; } 50%, 100% { opacity: 0; } }
        @keyframes fade-up { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes float { 0%, 100% { transform: translateY(0); } 50% { transform: translateY(-4px); } }
        @keyframes spin-slow { to { transform: rotate(360deg); } }

        .display { font-family: 'DM Serif Display', serif; }
        .serif { font-family: 'Fraunces', Georgia, serif; font-weight: 400; }
        .serif-i { font-family: 'Fraunces', Georgia, serif; font-style: italic; font-weight: 300; }
        .sans { font-family: 'Geist', system-ui, sans-serif; }
        .mono { font-family: 'JetBrains Mono', monospace; }
        .kr { font-family: 'Noto Serif KR', serif; }

        .grain-paper {
          position: absolute; inset: 0; pointer-events: none; z-index: 0;
          opacity: 0.4;
          background-image: url("data:image/svg+xml;utf8,<svg viewBox='0 0 400 400' xmlns='http://www.w3.org/2000/svg'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.65' numOctaves='2'/></filter><rect width='100%25' height='100%25' filter='url(%23n)' opacity='0.18'/></svg>");
          mix-blend-mode: multiply;
        }

        .phone-shell {
          width: 400px; height: 880px;
          border-radius: 60px;
          background: #1C1814;
          padding: 6px;
          position: relative;
          z-index: 2;
          box-shadow:
            0 100px 200px -50px rgba(80, 50, 30, 0.5),
            0 40px 80px -20px rgba(80, 50, 30, 0.3),
            0 0 0 1px rgba(255, 255, 255, 0.06),
            inset 0 0 0 0.5px rgba(0, 0, 0, 0.5);
          opacity: 0;
          animation: fade-up 0.9s cubic-bezier(0.2, 0.8, 0.2, 1) 0.1s forwards;
        }
        .phone-screen {
          width: 100%; height: 100%;
          border-radius: 54px;
          background: #FAEFDA;
          overflow: hidden;
          position: relative;
          display: flex;
          flex-direction: column;
        }

        .panel-retcon {
          position: relative;
          aspect-ratio: 16 / 11;
          border-radius: 4px;
          overflow: hidden;
          background: #1A1230;
          box-shadow:
            0 24px 48px -16px rgba(80, 50, 30, 0.25),
            0 0 0 0.5px rgba(28, 24, 20, 0.1);
        }
        .panel-shimmer::before {
          content: '';
          position: absolute; inset: 0;
          background: linear-gradient(100deg, transparent 30%, rgba(157, 123, 255, 0.32) 50%, transparent 70%);
          background-size: 240% 100%;
          animation: shimmer-vio 3s ease-in-out infinite;
          pointer-events: none;
        }

        .wave-bar { width: 2px; background: currentColor; border-radius: 1px; transform-origin: center; animation: wave-bar 1.1s ease-in-out infinite; }
        .agent-dot { width: 6px; height: 6px; border-radius: 999px; }
        .agent-dot.live { animation: pulse-soft 1.6s ease-in-out infinite; }

        .director-breathe { animation: breathe 4.5s ease-in-out infinite; }
        .float-soft { animation: float 5s ease-in-out infinite; }

        .cursor-tick {
          display: inline-block;
          width: 5px; height: 0.85em;
          background: #2A3F5F;
          margin-left: 3px;
          vertical-align: text-bottom;
          animation: blink 1s steps(1) infinite;
        }
        .retcon-mark {
          background: rgba(42, 63, 95, 0.1);
          padding: 1px 5px;
          border-radius: 2px;
          color: #2A3F5F;
          border-bottom: 1px solid rgba(42, 63, 95, 0.4);
          font-style: italic;
          font-weight: 400;
        }
        .next-chip {
          font-family: 'Fraunces', serif;
          font-size: 12px;
          padding: 6px 13px;
          background: transparent;
          border: 0.5px solid rgba(28, 24, 20, 0.15);
          border-radius: 999px;
          color: #4A3D31;
          cursor: pointer;
          transition: all 0.25s ease;
          flex-shrink: 0;
        }
        .next-chip:hover {
          background: rgba(221, 63, 26, 0.06);
          border-color: rgba(221, 63, 26, 0.4);
          color: #DD3F1A;
        }
        .next-chip.primary {
          background: #1C1814;
          color: #FAEFDA;
          border-color: #1C1814;
        }
        .next-chip.primary:hover { background: #2A1F18; }

        .scrollable {
          overflow-y: auto;
          -webkit-overflow-scrolling: touch;
          scrollbar-width: none;
        }
        .scrollable::-webkit-scrollbar { display: none; }
      `}</style>

      <div className="grain-paper" />

      <div
        style={{
          position: 'absolute',
          right: '-100px',
          top: '-80px',
          fontFamily: "'Noto Serif KR', serif",
          fontSize: 580,
          color: 'rgba(28, 24, 20, 0.025)',
          fontWeight: 500,
          userSelect: 'none',
          pointerEvents: 'none',
          zIndex: 0,
          lineHeight: 0.9,
        }}
      >
        場
      </div>

      <div style={{ marginBottom: 48, textAlign: 'center', zIndex: 2, position: 'relative' }}>
        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
          <span className="kr" style={{ fontSize: 16, color: '#DD3F1A' }}>場</span>
          <span
            className="mono"
            style={{ fontSize: 10, letterSpacing: '0.32em', color: '#8A7560', fontWeight: 500 }}
          >
            STORYBORN — FOR iOS
          </span>
          <span className="kr" style={{ fontSize: 16, color: '#DD3F1A' }}>場</span>
        </div>
        <h1
          className="display"
          style={{
            fontSize: 64,
            fontWeight: 400,
            margin: 0,
            letterSpacing: '-0.02em',
            color: '#1C1814',
            lineHeight: 1,
            marginBottom: 16,
          }}
        >
          Direct a manhwa,{' '}
          <span style={{ fontStyle: 'italic', color: '#DD3F1A' }}>by speaking.</span>
        </h1>
        <p
          className="serif-i"
          style={{
            fontSize: 17,
            color: '#6B5E4F',
            margin: 0,
            maxWidth: 540,
            lineHeight: 1.55,
            fontWeight: 300,
            marginLeft: 'auto',
            marginRight: 'auto',
          }}
        >
          Voice-first cinematic world engine. Pocket-sized. The Director listens, the panels render,
          your canon updates live.
        </p>
      </div>

      <div className="phone-shell">
        <div className="phone-screen">
          <div
            style={{
              height: 50,
              padding: '14px 32px 0',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              position: 'relative',
              flexShrink: 0,
            }}
          >
            <span
              className="sans"
              style={{ fontSize: 15, fontWeight: 600, color: '#1C1814', letterSpacing: '-0.01em' }}
            >
              9:41
            </span>

            <div
              style={{
                position: 'absolute',
                top: 11,
                left: '50%',
                transform: 'translateX(-50%)',
                width: 124,
                height: 36,
                borderRadius: 999,
                background: '#1C1814',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                padding: '0 14px',
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <span
                  className="agent-dot live"
                  style={{ background: '#7AE3A0', width: 5, height: 5 }}
                />
                <span
                  className="mono"
                  style={{ fontSize: 9, color: '#7AE3A0', letterSpacing: '0.1em', fontWeight: 500 }}
                >
                  {fmt(time)}
                </span>
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1,
                  color: '#DD3F1A',
                  height: 14,
                }}
              >
                {[5, 9, 12, 7, 10].map((h, i) => (
                  <span
                    key={i}
                    className="wave-bar"
                    style={{ height: h, animationDelay: `${i * 0.1}s`, width: 1.5 }}
                  />
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#1C1814' }}>
              <Signal size={14} strokeWidth={2.5} />
              <Wifi size={14} strokeWidth={2.5} />
              <BatteryFull size={18} strokeWidth={2} />
            </div>
          </div>

          <div
            style={{
              padding: '8px 24px 14px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexShrink: 0,
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div
                className="director-breathe"
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 999,
                  background: 'radial-gradient(circle at 35% 35%, #3A2A48 0%, #15101E 100%)',
                  border: '0.5px solid rgba(157, 123, 255, 0.4)',
                  position: 'relative',
                  overflow: 'hidden',
                  boxShadow: '0 0 14px rgba(42, 63, 95, 0.18)',
                }}
              >
                <DirectorMini />
              </div>
              <div>
                <div className="display" style={{ fontSize: 17, lineHeight: 1, color: '#1C1814' }}>
                  Storyborn
                </div>
                <div
                  className="mono"
                  style={{
                    fontSize: 8,
                    letterSpacing: '0.2em',
                    color: '#A89886',
                    marginTop: 2,
                  }}
                >
                  EP 01 · SCENE 02
                </div>
              </div>
            </div>
            <button
              style={{
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                padding: 4,
                display: 'flex',
                flexDirection: 'column',
                gap: 4,
              }}
            >
              <span style={{ width: 16, height: 1.5, background: '#1C1814', borderRadius: 2 }} />
              <span style={{ width: 16, height: 1.5, background: '#1C1814', borderRadius: 2 }} />
            </button>
          </div>

          <div className="scrollable" style={{ flex: 1, padding: '12px 24px 0' }}>
            <div
              style={{
                padding: '14px 16px',
                background: 'rgba(42, 63, 95, 0.04)',
                border: '0.5px solid rgba(42, 63, 95, 0.14)',
                borderRadius: 14,
                marginBottom: 28,
                display: 'flex',
                alignItems: 'center',
                gap: 12,
              }}
            >
              <div style={{ flex: 1, minWidth: 0 }}>
                <div
                  className="mono"
                  style={{
                    fontSize: 9,
                    letterSpacing: '0.2em',
                    color: '#2A3F5F',
                    fontWeight: 500,
                    marginBottom: 4,
                  }}
                >
                  DIRECTOR GEON · LIVE
                </div>
                <div
                  className="serif-i"
                  style={{ fontSize: 13, color: '#1C1814', lineHeight: 1.4, fontWeight: 300 }}
                >
                  &ldquo;oh, that&rsquo;s a beautiful twist. give me a moment&hellip;&rdquo;
                </div>
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  color: '#DD3F1A',
                  height: 22,
                }}
              >
                {[6, 14, 18, 10, 16, 8].map((h, i) => (
                  <span
                    key={i}
                    className="wave-bar"
                    style={{ height: h, animationDelay: `${i * 0.1}s` }}
                  />
                ))}
              </div>
            </div>

            <div style={{ marginBottom: 24 }}>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 10 }}>
                <span className="kr" style={{ color: '#DD3F1A', fontSize: 16 }}>第二場</span>
                <span
                  className="mono"
                  style={{ fontSize: 9, letterSpacing: '0.22em', color: '#A89886' }}
                >
                  SCENE 02 · 3 / 8
                </span>
              </div>
              <h2
                className="display"
                style={{
                  fontSize: 38,
                  fontWeight: 400,
                  margin: 0,
                  lineHeight: 1.05,
                  letterSpacing: '-0.02em',
                  color: '#1C1814',
                }}
              >
                The confession.
              </h2>
            </div>

            <div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  marginBottom: 12,
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span
                    className="mono"
                    style={{
                      fontSize: 10,
                      color: '#1C1814',
                      fontWeight: 500,
                      letterSpacing: '0.1em',
                    }}
                  >
                    BEAT 03
                  </span>
                  <span
                    style={{ width: 3, height: 3, borderRadius: 999, background: '#A89886' }}
                  />
                  <span
                    className="mono"
                    style={{ fontSize: 10, color: '#6B5E4F', letterSpacing: '0.06em' }}
                  >
                    0:51
                  </span>
                </div>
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
                    fontWeight: 500,
                  }}
                >
                  REVISED
                </span>
              </div>

              <div
                className="mono"
                style={{
                  fontSize: 10,
                  letterSpacing: '0.2em',
                  color: '#6B5E4F',
                  marginBottom: 14,
                  fontWeight: 500,
                }}
              >
                EXT. NEON ALLEY — RAIN — NIGHT
              </div>

              <div className="panel-retcon panel-shimmer">
                <PanelRetconMobile />
                <div
                  style={{
                    position: 'absolute',
                    top: 10,
                    right: 10,
                    zIndex: 5,
                    display: 'flex',
                    alignItems: 'center',
                    gap: 6,
                    padding: '4px 9px',
                    background: 'rgba(11, 9, 8, 0.7)',
                    backdropFilter: 'blur(12px)',
                    border: '0.5px solid rgba(157, 123, 255, 0.5)',
                    borderRadius: 999,
                  }}
                >
                  <span
                    className="agent-dot live"
                    style={{ background: '#9D7BFF', width: 4, height: 4 }}
                  />
                  <span
                    className="mono"
                    style={{
                      fontSize: 8,
                      letterSpacing: '0.2em',
                      color: '#D4C5FF',
                      fontWeight: 500,
                    }}
                  >
                    REGEN
                  </span>
                </div>
                <div
                  style={{
                    position: 'absolute',
                    bottom: 10,
                    left: 12,
                    zIndex: 5,
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 8,
                    letterSpacing: '0.22em',
                    color: 'rgba(250, 239, 218, 0.55)',
                    fontWeight: 500,
                  }}
                >
                  PNL · 03
                </div>
              </div>

              <div style={{ marginTop: 22 }}>
                <p
                  className="serif"
                  style={{
                    fontSize: 16,
                    lineHeight: 1.6,
                    color: '#1C1814',
                    margin: 0,
                    fontWeight: 400,
                  }}
                >
                  Across the alley, a figure in a black hood watches him.{' '}
                  <span className="retcon-mark">His sister.</span>
                  <span className="cursor-tick" />
                </p>

                <div
                  style={{
                    marginTop: 18,
                    paddingLeft: 16,
                    borderLeft: '2px solid rgba(42, 63, 95, 0.35)',
                  }}
                >
                  <div
                    style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 6 }}
                  >
                    <span
                      className="mono"
                      style={{
                        fontSize: 10,
                        letterSpacing: '0.22em',
                        color: '#1C1814',
                        fontWeight: 500,
                      }}
                    >
                      SERAPHINA
                    </span>
                    <span className="serif-i" style={{ fontSize: 11, color: '#A89886' }}>
                      (whisper)
                    </span>
                  </div>
                  <p
                    className="serif-i"
                    style={{
                      fontSize: 16,
                      color: '#1C1814',
                      margin: 0,
                      lineHeight: 1.5,
                      fontWeight: 300,
                    }}
                  >
                    &ldquo;Brother. You shouldn&rsquo;t have come back.&rdquo;
                  </p>
                </div>
              </div>

              <div
                style={{
                  marginTop: 24,
                  padding: '18px 20px',
                  background:
                    'linear-gradient(135deg, rgba(42, 63, 95, 0.06), rgba(42, 63, 95, 0.02))',
                  border: '0.5px solid rgba(42, 63, 95, 0.18)',
                  borderLeft: '2px solid #2A3F5F',
                  borderRadius: 4,
                }}
              >
                <div
                  style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}
                >
                  <Sparkles size={12} color="#2A3F5F" />
                  <span
                    className="mono"
                    style={{
                      fontSize: 9,
                      letterSpacing: '0.22em',
                      color: '#2A3F5F',
                      fontWeight: 500,
                    }}
                  >
                    CANON RETCON · 0:51
                  </span>
                </div>
                <div
                  className="display"
                  style={{
                    fontSize: 17,
                    color: '#1C1814',
                    lineHeight: 1.3,
                    marginBottom: 12,
                    fontWeight: 400,
                  }}
                >
                  <span style={{ textDecoration: 'line-through', opacity: 0.4, color: '#6B5E4F' }}>
                    Seraphina · unknown villain
                  </span>
                  <br />
                  <span style={{ fontStyle: 'italic', color: '#2A3F5F' }}>
                    ↳ sister of the prince
                  </span>
                </div>
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    flexWrap: 'wrap',
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 9,
                    letterSpacing: '0.08em',
                    color: '#2A3F5F',
                  }}
                >
                  <span style={{ color: '#A89886' }}>SYNCING</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <RotateCcw
                      size={9}
                      style={{ animation: 'spin-slow 3s linear infinite' }}
                    />{' '}
                    PNL 03
                  </span>
                  <span style={{ color: '#C2B5A1' }}>·</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <RotateCcw
                      size={9}
                      style={{ animation: 'spin-slow 3s linear infinite' }}
                    />{' '}
                    PNL 07
                  </span>
                  <span style={{ color: '#C2B5A1' }}>·</span>
                  <span>CAST</span>
                </div>
              </div>

              <div
                style={{
                  marginTop: 28,
                  paddingTop: 22,
                  borderTop: '0.5px solid rgba(28, 24, 20, 0.08)',
                }}
              >
                <div
                  style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}
                >
                  <Plus size={12} color="#6B5E4F" />
                  <span
                    className="mono"
                    style={{
                      fontSize: 9,
                      letterSpacing: '0.22em',
                      color: '#6B5E4F',
                      fontWeight: 500,
                    }}
                  >
                    NEXT BEAT
                  </span>
                </div>
                <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                  <button className="next-chip primary">Continue</button>
                  <button className="next-chip">Add a twist</button>
                  <button className="next-chip">Flashback</button>
                </div>
              </div>

              <div style={{ height: 24 }} />
            </div>
          </div>

          <div
            style={{
              padding: '14px 20px 10px',
              background:
                'linear-gradient(180deg, rgba(250, 239, 218, 0) 0%, rgba(250, 239, 218, 0.95) 25%, rgba(250, 239, 218, 1) 100%)',
              backdropFilter: 'blur(12px)',
              display: 'flex',
              alignItems: 'center',
              gap: 12,
              flexShrink: 0,
            }}
          >
            <button
              style={{
                width: 36,
                height: 36,
                borderRadius: 999,
                background: 'transparent',
                border: '0.5px solid rgba(28, 24, 20, 0.18)',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: '#6B5E4F',
                flexShrink: 0,
                transition: 'all 0.2s ease',
              }}
            >
              <ImagePlus size={15} strokeWidth={1.8} />
            </button>

            <div
              style={{
                flex: 1,
                padding: '10px 16px',
                background: '#FFFFFF',
                border: '0.5px solid rgba(28, 24, 20, 0.12)',
                borderRadius: 999,
                fontFamily: "'Fraunces', serif",
                fontSize: 13,
                fontStyle: 'italic',
                color: '#A89886',
                fontWeight: 300,
              }}
            >
              speak, or type direction…
            </div>

            <button
              onClick={() => setListening((l) => !l)}
              className="float-soft"
              style={{
                width: 48,
                height: 48,
                borderRadius: 999,
                background: listening ? '#2A3F5F' : '#DD3F1A',
                border: 'none',
                cursor: 'pointer',
                color: '#FAEFDA',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: listening
                  ? '0 12px 28px -8px rgba(42, 63, 95, 0.45), 0 0 0 1px rgba(42, 63, 95, 0.2)'
                  : '0 12px 28px -8px rgba(221, 63, 26, 0.45), 0 0 0 1px rgba(221, 63, 26, 0.2)',
                transition: 'all 0.3s cubic-bezier(0.2, 0.8, 0.2, 1)',
                flexShrink: 0,
              }}
            >
              <Mic size={18} strokeWidth={2.4} />
            </button>
          </div>

          <div
            style={{
              padding: '8px 0 12px',
              display: 'flex',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <div style={{ width: 134, height: 5, borderRadius: 999, background: '#1C1814' }} />
          </div>
        </div>
      </div>

      <div
        style={{
          marginTop: 56,
          textAlign: 'center',
          maxWidth: 540,
          zIndex: 2,
          position: 'relative',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: 24,
            marginBottom: 20,
          }}
        >
          <FeatureChip kr="話" label="WEBTOON-NATIVE" />
          <FeatureChip kr="聲" label="VOICE-FIRST" />
          <FeatureChip kr="典" label="LIVE CANON" />
        </div>
        <p
          className="serif-i"
          style={{
            fontSize: 14,
            color: '#6B5E4F',
            margin: 0,
            lineHeight: 1.6,
            fontWeight: 300,
          }}
        >
          Tap the mic, speak a story idea. The Director answers. Panels render in real time. Change
          a fact mid-conversation — your canon, characters, and panels all update at once.
        </p>
      </div>
    </div>
  );
}

function FeatureChip({ kr, label }: { kr: string; label: string }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
      <span
        style={{
          fontFamily: "'Noto Serif KR', serif",
          fontSize: 14,
          color: '#DD3F1A',
        }}
      >
        {kr}
      </span>
      <span
        style={{
          fontFamily: "'JetBrains Mono', monospace",
          fontSize: 9,
          letterSpacing: '0.24em',
          color: '#1C1814',
          fontWeight: 500,
        }}
      >
        {label}
      </span>
    </div>
  );
}

function DirectorMini() {
  return (
    <svg viewBox="0 0 32 32" style={{ width: '100%', height: '100%' }}>
      <defs>
        <radialGradient id="dmFace" cx="38%" cy="35%">
          <stop offset="0%" stopColor="#3A2A48" />
          <stop offset="100%" stopColor="#15101E" />
        </radialGradient>
      </defs>
      <circle cx="16" cy="16" r="16" fill="url(#dmFace)" />
      <ellipse cx="16" cy="27" rx="9" ry="5" fill="#0B0810" />
      <circle cx="16" cy="14" r="6" fill="#0B0810" />
      <circle cx="14" cy="13" r="0.7" fill="#9D7BFF" />
      <circle cx="18" cy="13" r="0.7" fill="#9D7BFF" />
    </svg>
  );
}

function PanelRetconMobile() {
  return (
    <svg
      viewBox="0 0 800 550"
      preserveAspectRatio="xMidYMid slice"
      style={{ display: 'block', width: '100%', height: '100%' }}
    >
      <defs>
        <linearGradient id="violetSkyM" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0%" stopColor="#1A1230" />
          <stop offset="100%" stopColor="#2A1A40" />
        </linearGradient>
        <linearGradient id="rimVioM" x1="0" x2="1" y1="0" y2="0">
          <stop offset="0%" stopColor="#9D7BFF" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#9D7BFF" stopOpacity="0" />
        </linearGradient>
        <radialGradient id="streetGlowM" cx="50%" cy="100%">
          <stop offset="0%" stopColor="#9D7BFF" stopOpacity="0.18" />
          <stop offset="100%" stopColor="#9D7BFF" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="800" height="550" fill="url(#violetSkyM)" />
      <rect width="800" height="550" fill="#9D7BFF" opacity="0.05" />
      <rect width="800" height="550" fill="url(#streetGlowM)" />

      {[60, 160, 280, 380, 500, 620, 720].map((x, i) => (
        <line
          key={i}
          x1={x}
          y1="-10"
          x2={x - 25}
          y2="120"
          stroke="#9D7BFF"
          strokeWidth="0.7"
          opacity="0.2"
        />
      ))}

      <polygon points="0,180 240,230 240,550 0,550" fill="#0A0612" />
      <polygon points="800,180 560,230 560,550 800,550" fill="#0A0612" />

      <rect y="470" width="800" height="80" fill="#06030C" />
      <ellipse cx="400" cy="510" rx="350" ry="14" fill="#9D7BFF" opacity="0.15" />

      <rect x="280" y="280" width="2" height="60" fill="#9D7BFF" opacity="0.4" />
      <rect x="510" y="270" width="2" height="80" fill="#9D7BFF" opacity="0.4" />

      <g transform="translate(220, 230)" opacity="0.55">
        <rect x="-10" y="-10" width="120" height="240" fill="url(#rimVioM)" opacity="0.4" />
        <path
          d="M 30 240 L 30 110 Q 30 60 70 60 Q 110 60 110 110 L 110 240 Z"
          fill="#000"
        />
        <path
          d="M 25 130 Q 25 50 70 30 Q 115 50 115 130 Q 105 110 90 105 L 90 140 L 50 140 L 50 105 Q 35 110 25 130 Z"
          fill="#000"
        />
        <ellipse cx="70" cy="92" rx="18" ry="22" fill="#08040E" />
      </g>

      <g transform="translate(490, 200)">
        <rect
          x="-10"
          y="-15"
          width="135"
          height="280"
          fill="url(#rimVioM)"
          opacity="0.55"
          style={{ transform: 'scaleX(-1)', transformOrigin: '62px center' }}
        />
        <path
          d="M 35 270 L 35 130 Q 35 70 85 70 Q 135 70 135 130 L 135 270 Z"
          fill="#000"
        />
        <path
          d="M 28 145 Q 28 55 85 38 Q 142 55 142 145 Q 130 122 117 118 L 117 152 L 53 152 L 53 118 Q 38 122 28 145 Z"
          fill="#000"
        />
        <ellipse cx="85" cy="108" rx="22" ry="26" fill="#08040E" />
        <circle cx="91" cy="106" r="1.4" fill="#9D7BFF" opacity="0.95" />
        <path
          d="M 35 270 L 35 130 Q 35 70 60 50"
          stroke="#9D7BFF"
          strokeWidth="1"
          fill="none"
          opacity="0.7"
        />
      </g>

      <g fill="#9D7BFF" opacity="0.4">
        <rect x="20" y="20" width="14" height="1" />
        <rect x="20" y="20" width="1" height="14" />
        <rect x="766" y="20" width="14" height="1" />
        <rect x="779" y="20" width="1" height="14" />
        <rect x="20" y="529" width="14" height="1" />
        <rect x="20" y="516" width="1" height="14" />
        <rect x="766" y="529" width="14" height="1" />
        <rect x="779" y="516" width="1" height="14" />
      </g>
    </svg>
  );
}
