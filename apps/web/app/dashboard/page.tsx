'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  ArrowUpRight,
  Clock,
  Film,
  GitBranch,
  ImagePlus,
  Mic,
  Plus,
  Search,
  Sparkles,
  Volume2,
} from 'lucide-react';

type ProjectFormat = 'manhwa' | 'film' | 'novel' | 'game';

interface ProjectCard {
  id: string;
  title: string;
  subtitle: string;
  format: ProjectFormat;
  glyph: string;
  beatsDone: number;
  beatsTotal: number;
  lastEdited: string;
  cover: string;
  accent: string;
}

const PROJECTS: ProjectCard[] = [
  {
    id: 'seoul-prince',
    title: 'The Hacker Monk of Seoul',
    subtitle: 'Cyberpunk · 12 episodes',
    format: 'manhwa',
    glyph: '漫',
    beatsDone: 3,
    beatsTotal: 8,
    lastEdited: '4m ago',
    cover: 'linear-gradient(160deg, #1A1230 0%, #2A1A40 55%, #FF5A2C 130%)',
    accent: '#FF7A4A',
  },
  {
    id: 'edo-noir',
    title: 'Lanterns at Yotsuya',
    subtitle: 'Edo noir · whodunit',
    format: 'film',
    glyph: '映',
    beatsDone: 6,
    beatsTotal: 9,
    lastEdited: '2h ago',
    cover: 'linear-gradient(160deg, #0E1A2A 0%, #1F2940 55%, #8F75FF 130%)',
    accent: '#9D7BFF',
  },
  {
    id: 'solar-rite',
    title: 'The Solar Rite',
    subtitle: 'Solarpunk · novel · 4 chapters',
    format: 'novel',
    glyph: '文',
    beatsDone: 14,
    beatsTotal: 30,
    lastEdited: 'yesterday',
    cover: 'linear-gradient(160deg, #2A1F18 0%, #3F2E1F 55%, #F4B85B 130%)',
    accent: '#F4B85B',
  },
  {
    id: 'tideglass',
    title: 'Tideglass',
    subtitle: 'Game · interactive · alpha',
    format: 'game',
    glyph: '戯',
    beatsDone: 2,
    beatsTotal: 12,
    lastEdited: '3 days ago',
    cover: 'linear-gradient(160deg, #0A2826 0%, #154038 55%, #69E7FF 130%)',
    accent: '#69E7FF',
  },
];

const TEMPLATES = [
  { id: 'cyberpunk-seoul', name: 'Cyberpunk Seoul', glyph: '夜', tag: 'noir · neon · rain', accent: '#FF5A2C' },
  { id: 'regency-court',    name: 'Regency Court',   glyph: '宮', tag: 'romance · scandal',    accent: '#F4B85B' },
  { id: 'space-western',    name: 'Space Western',   glyph: '荒', tag: 'frontier · grit',      accent: '#69E7FF' },
  { id: 'edo-noir',         name: 'Edo Noir',        glyph: '影', tag: 'whisper · shadow',     accent: '#8F75FF' },
  { id: 'solarpunk',        name: 'Solarpunk',       glyph: '陽', tag: 'hope · garden',        accent: '#80EFB4' },
];

interface Activity {
  kind: 'retcon' | 'panel' | 'voice' | 'beat';
  title: string;
  meta: string;
  time: string;
  accent: string;
}

const ACTIVITY: Activity[] = [
  { kind: 'retcon', title: 'Seraphina · sister of the prince', meta: 'Hacker Monk · canon v12',  time: '4m',  accent: '#8F75FF' },
  { kind: 'panel',  title: 'Panel 03 regenerated',             meta: 'Hacker Monk · Beat 03',    time: '5m',  accent: '#FF5A2C' },
  { kind: 'voice',  title: 'Director session · 0:51',          meta: 'Hacker Monk · take 03',    time: '8m',  accent: '#69E7FF' },
  { kind: 'beat',   title: 'Beat 02 committed',                meta: 'Hacker Monk · scene 02',   time: '11m', accent: '#80EFB4' },
  { kind: 'panel',  title: 'Panel 02 rendered',                meta: 'Hacker Monk · Beat 02',    time: '14m', accent: '#FF5A2C' },
  { kind: 'retcon', title: 'Underground Code Order revealed',  meta: 'Hacker Monk · canon v11',  time: '32m', accent: '#8F75FF' },
];

const STATS = [
  { label: 'STORIES',    value: '4',    sub: 'in progress',     accent: '#FF5A2C' },
  { label: 'BEATS',      value: '25',   sub: 'this week',       accent: '#F4B85B' },
  { label: 'PANELS',     value: '142',  sub: 'rendered',        accent: '#8F75FF' },
  { label: 'DIRECTED',   value: '7.4h', sub: 'voice sessions',  accent: '#69E7FF' },
];

export default function StorybornDashboard() {
  const [time, setTime] = useState<string>('');

  useEffect(() => {
    const update = () => {
      const d = new Date();
      setTime(
        `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
      );
    };
    update();
    const i = setInterval(update, 30_000);
    return () => clearInterval(i);
  }, []);

  return (
    <main className="sb-dash">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Fraunces:opsz,wght@9..144,300;9..144,400;9..144,500;9..144,600&family=Geist:wght@300;400;500;600;700&family=JetBrains+Mono:wght@400;500;600&family=Noto+Serif+KR:wght@400;500&display=swap');

        .sb-dash {
          --paper: #f7efe1;
          --ink: #11100f;
          --muted: rgba(247, 239, 225, 0.68);
          --dim: rgba(247, 239, 225, 0.42);
          --line: rgba(247, 239, 225, 0.10);
          --line-strong: rgba(247, 239, 225, 0.22);
          --orange: #ff5a2c;
          --gold: #f4b85b;
          --violet: #8f75ff;
          --cyan: #69e7ff;
          --green: #80efb4;
          min-height: 100vh;
          background: #070707;
          color: var(--paper);
          font-family: "Geist", system-ui, sans-serif;
          overflow-x: hidden;
        }
        .sb-dash *, .sb-dash *::before, .sb-dash *::after { box-sizing: border-box; }
        .sb-dash a { text-decoration: none; color: inherit; }
        .display { font-family: 'DM Serif Display', Georgia, serif; }
        .serif-i { font-family: 'Fraunces', Georgia, serif; font-style: italic; font-weight: 300; }
        .mono { font-family: 'JetBrains Mono', monospace; }
        .kr { font-family: 'Noto Serif KR', serif; }

        @keyframes drift1 { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(60px,-40px) scale(1.1); } }
        @keyframes drift2 { 0%,100% { transform: translate(0,0) scale(1); } 50% { transform: translate(-50px,30px) scale(1.08); } }
        @keyframes pulse-soft { 0%,100% { opacity: 1; } 50% { opacity: 0.5; } }
        @keyframes glow-pulse { 0%,100% { box-shadow: 0 18px 48px -10px rgba(255,90,44,0.5), 0 0 0 0 rgba(255,90,44,0.45); } 50% { box-shadow: 0 22px 64px -8px rgba(255,90,44,0.65), 0 0 0 14px rgba(255,90,44,0); } }
        @keyframes fade-up { from { opacity: 0; transform: translateY(16px); } to { opacity: 1; transform: translateY(0); } }
        @keyframes shimmer-text { 0% { background-position: 0% 50%; } 100% { background-position: 200% 50%; } }
        @keyframes wave-bar { 0%,100% { transform: scaleY(0.3); } 50% { transform: scaleY(1); } }

        /* mesh */
        .sb-mesh {
          position: fixed; inset: 0; z-index: 0; pointer-events: none; overflow: hidden;
        }
        .sb-blob {
          position: absolute; border-radius: 50%; filter: blur(110px); opacity: 0.32;
        }
        .sb-blob.b1 { top: -10%; left: -8%; width: 640px; height: 640px;
          background: radial-gradient(circle, var(--orange) 0%, transparent 60%);
          animation: drift1 26s ease-in-out infinite; }
        .sb-blob.b2 { bottom: -12%; right: -10%; width: 720px; height: 720px;
          background: radial-gradient(circle, var(--violet) 0%, transparent 60%);
          animation: drift2 30s ease-in-out infinite; }
        .sb-blob.b3 { top: 30%; right: 30%; width: 460px; height: 460px;
          background: radial-gradient(circle, var(--cyan) 0%, transparent 60%);
          opacity: 0.18;
          animation: drift1 34s ease-in-out infinite reverse; }

        .sb-noise {
          position: fixed; inset: 0; z-index: 1; pointer-events: none; opacity: 0.06; mix-blend-mode: overlay;
          background-image: url("data:image/svg+xml;utf8,<svg viewBox='0 0 320 320' xmlns='http://www.w3.org/2000/svg'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>");
        }

        /* nav */
        .sb-nav {
          position: sticky; top: 20px; z-index: 30;
          width: min(1240px, calc(100% - 40px));
          margin: 20px auto 0;
          display: grid;
          grid-template-columns: minmax(240px, 1fr) auto minmax(240px, 1fr);
          gap: 16px; align-items: center;
          padding: 10px 12px 10px 16px;
          border: 1px solid rgba(247, 239, 225, 0.16);
          border-radius: 10px;
          background: rgba(10, 9, 9, 0.72);
          backdrop-filter: blur(22px) saturate(140%);
          -webkit-backdrop-filter: blur(22px) saturate(140%);
          box-shadow: 0 22px 80px rgba(0,0,0,0.32);
        }
        .sb-brand { display: flex; align-items: center; gap: 10px; }
        .sb-mark {
          width: 34px; height: 34px;
          display: grid; place-items: center;
          border-radius: 7px;
          background: linear-gradient(135deg, var(--orange), var(--violet));
          color: #080707;
        }
        .sb-brand strong {
          font-family: 'DM Serif Display', Georgia, serif;
          font-size: 22px; font-weight: 400; line-height: 1; display: block;
        }
        .sb-brand span:last-child {
          font-family: 'Fraunces', Georgia, serif;
          font-style: italic; color: var(--dim); font-size: 12px; line-height: 1.15;
        }
        .sb-tabs { display: flex; gap: 4px; justify-self: center; }
        .sb-tab, .sb-tab-active {
          padding: 8px 14px; border-radius: 7px; font-size: 13px; font-weight: 600;
          color: var(--muted); background: transparent; border: 1px solid transparent;
          transition: all 0.18s ease;
        }
        .sb-tab:hover { color: var(--paper); background: rgba(247, 239, 225, 0.06); }
        .sb-tab-active {
          color: var(--paper);
          background: rgba(247, 239, 225, 0.10);
          border-color: rgba(247, 239, 225, 0.18);
        }
        .sb-actions { display: flex; gap: 8px; justify-self: end; }
        .btn-ghost {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 0 14px; min-height: 40px; border-radius: 7px;
          color: var(--paper); font-size: 13px; font-weight: 600;
          border: 1px solid rgba(247, 239, 225, 0.18);
          background: rgba(247, 239, 225, 0.05);
          cursor: pointer; transition: all 0.18s ease;
        }
        .btn-ghost:hover { transform: translateY(-2px); border-color: rgba(247, 239, 225, 0.32); }
        .btn-grad {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 0 16px; min-height: 40px; border-radius: 7px;
          color: #140b07; font-size: 13px; font-weight: 700;
          border: 1px solid rgba(255,90,44,0.9);
          background: linear-gradient(135deg, #ffb15f, var(--orange));
          box-shadow: 0 14px 36px -8px rgba(255,90,44,0.45);
          cursor: pointer; transition: all 0.18s ease;
        }
        .btn-grad:hover { transform: translateY(-2px); }

        /* container */
        .sb-container {
          position: relative; z-index: 2;
          width: min(1240px, calc(100% - 48px));
          margin: 0 auto;
          padding: 56px 0 80px;
        }

        /* greeting */
        .sb-greeting {
          display: flex; align-items: flex-end; justify-content: space-between; gap: 24px;
          margin-bottom: 36px; flex-wrap: wrap;
          opacity: 0; animation: fade-up 0.9s cubic-bezier(0.2,0.8,0.2,1) 0.1s forwards;
        }
        .sb-greeting .eyebrow {
          display: inline-flex; align-items: center; gap: 10px;
          font-family: 'JetBrains Mono', monospace;
          font-size: 11px; letter-spacing: 0.28em; font-weight: 600;
          color: var(--orange);
          margin-bottom: 14px;
        }
        .sb-greeting .glyph { font-family: 'Noto Serif KR', serif; font-size: 14px; color: var(--gold); letter-spacing: 0; }
        .sb-greeting h1 {
          font-family: 'DM Serif Display', Georgia, serif;
          font-size: clamp(40px, 5vw, 64px);
          line-height: 1.02; letter-spacing: -0.022em;
          margin: 0 0 12px; color: var(--paper);
        }
        .sb-greeting h1 em {
          font-style: italic;
          background: linear-gradient(135deg, var(--orange) 0%, var(--gold) 60%, var(--violet) 100%);
          background-size: 200% auto;
          -webkit-background-clip: text; background-clip: text; color: transparent;
          animation: shimmer-text 8s linear infinite;
        }
        .sb-greeting p {
          font-family: 'Fraunces', Georgia, serif; font-style: italic; font-weight: 300;
          font-size: 17px; color: var(--muted); margin: 0; max-width: 520px; line-height: 1.5;
        }
        .sb-clock {
          padding: 12px 18px;
          border: 1px solid var(--line-strong);
          border-radius: 10px;
          background: rgba(15,12,12,0.6);
          backdrop-filter: blur(12px);
        }
        .sb-clock .label { font-family: 'JetBrains Mono', monospace; font-size: 9px; letter-spacing: 0.24em; color: var(--dim); font-weight: 600; }
        .sb-clock .time { font-family: 'DM Serif Display', serif; font-size: 32px; line-height: 1; margin-top: 4px; }

        /* quick action banner */
        .sb-action {
          position: relative; overflow: hidden;
          border-radius: 16px;
          padding: 32px;
          background:
            radial-gradient(circle at 12% 22%, rgba(255,90,44,0.45), transparent 55%),
            radial-gradient(circle at 88% 78%, rgba(143,117,255,0.5), transparent 55%),
            linear-gradient(135deg, #181210 0%, #1d1416 100%);
          border: 1px solid var(--line-strong);
          display: grid; grid-template-columns: 1fr auto; gap: 24px; align-items: center;
          margin-bottom: 56px;
          box-shadow: 0 40px 100px -30px rgba(0,0,0,0.6);
          opacity: 0; animation: fade-up 0.9s cubic-bezier(0.2,0.8,0.2,1) 0.2s forwards;
        }
        .sb-action h2 {
          font-family: 'DM Serif Display', serif;
          font-size: clamp(28px, 3.4vw, 40px);
          line-height: 1.1; letter-spacing: -0.018em;
          margin: 0 0 8px;
        }
        .sb-action h2 em {
          font-style: italic;
          background: linear-gradient(135deg, #ffb15f, var(--orange));
          -webkit-background-clip: text; background-clip: text; color: transparent;
        }
        .sb-action p {
          font-family: 'Fraunces', Georgia, serif; font-style: italic; font-weight: 300;
          font-size: 16px; color: var(--muted); margin: 0;
        }
        .sb-action-meta {
          display: flex; gap: 8px; margin-top: 18px;
        }
        .meta-pill {
          display: inline-flex; align-items: center; gap: 6px;
          font-family: 'JetBrains Mono', monospace;
          font-size: 10px; letter-spacing: 0.16em; font-weight: 600;
          padding: 6px 12px;
          border: 1px solid var(--line-strong);
          border-radius: 999px;
          color: var(--muted);
          background: rgba(247,239,225,0.04);
        }
        .meta-pill .dot { width: 6px; height: 6px; border-radius: 999px; background: var(--orange); animation: pulse-soft 1.4s ease-in-out infinite; }
        .mic-fab {
          width: 96px; height: 96px; border-radius: 999px;
          display: grid; place-items: center;
          background: linear-gradient(135deg, #ffb15f 0%, var(--orange) 100%);
          color: #1A0B05;
          border: 1px solid rgba(255,90,44,0.9);
          cursor: pointer;
          animation: glow-pulse 2.6s ease-in-out infinite;
          transition: transform 0.3s ease;
          flex-shrink: 0;
        }
        .mic-fab:hover { transform: scale(1.05); }

        /* section header */
        .sb-section { margin-bottom: 56px; }
        .sb-section-head {
          display: flex; align-items: center; justify-content: space-between; gap: 16px;
          padding-bottom: 16px; margin-bottom: 24px;
          border-bottom: 1px solid var(--line);
        }
        .sb-section-head .left { display: flex; align-items: center; gap: 12px; }
        .sb-section-head .glyph {
          font-family: 'Noto Serif KR', serif; font-size: 18px;
          background: linear-gradient(135deg, var(--orange), var(--gold));
          -webkit-background-clip: text; background-clip: text; color: transparent;
        }
        .sb-section-head .label {
          font-family: 'JetBrains Mono', monospace;
          font-size: 11px; letter-spacing: 0.28em; font-weight: 600; color: var(--muted);
        }
        .sb-section-head .title {
          font-family: 'DM Serif Display', serif;
          font-size: 26px; line-height: 1; color: var(--paper);
        }
        .sb-section-head .meta {
          font-family: 'JetBrains Mono', monospace;
          font-size: 11px; letter-spacing: 0.18em; color: var(--dim);
          font-weight: 500;
        }

        /* projects grid */
        .sb-projects {
          display: grid; grid-template-columns: repeat(3, 1fr); gap: 18px;
        }
        @media (max-width: 1024px) { .sb-projects { grid-template-columns: repeat(2, 1fr); } }
        @media (max-width: 640px)  { .sb-projects { grid-template-columns: 1fr; } }
        .project-card {
          position: relative;
          display: flex; flex-direction: column;
          border: 1px solid var(--line);
          border-radius: 14px;
          background: rgba(15,12,12,0.5);
          overflow: hidden;
          cursor: pointer;
          transition: transform 0.4s cubic-bezier(0.2,0.8,0.2,1), border-color 0.3s ease, box-shadow 0.3s ease;
        }
        .project-card:hover {
          transform: translateY(-4px);
          border-color: var(--line-strong);
          box-shadow: 0 30px 60px -20px rgba(0,0,0,0.6);
        }
        .project-cover {
          position: relative;
          aspect-ratio: 16 / 10;
          overflow: hidden;
        }
        .project-cover .glow {
          position: absolute; inset: 0;
          background: radial-gradient(circle at 30% 30%, rgba(255,255,255,0.18), transparent 55%);
        }
        .project-cover .ornament {
          position: absolute; top: 16px; left: 16px;
          font-family: 'Noto Serif KR', serif;
          font-size: 56px; line-height: 1;
          color: rgba(247,239,225,0.92);
        }
        .project-cover .badge {
          position: absolute; top: 16px; right: 16px;
          display: inline-flex; align-items: center; gap: 6px;
          padding: 5px 10px; border-radius: 999px;
          background: rgba(7,7,7,0.7); backdrop-filter: blur(8px);
          border: 1px solid rgba(247,239,225,0.18);
          font-family: 'JetBrains Mono', monospace;
          font-size: 9px; letter-spacing: 0.18em; font-weight: 600; color: var(--paper);
          text-transform: uppercase;
        }
        .project-cover .badge .dot { width: 5px; height: 5px; border-radius: 999px; background: var(--green); animation: pulse-soft 1.5s ease-in-out infinite; }
        .project-meta {
          padding: 18px 18px 16px;
          display: flex; flex-direction: column; gap: 10px;
          flex: 1;
        }
        .project-meta .title {
          font-family: 'DM Serif Display', serif; font-size: 20px; line-height: 1.12; color: var(--paper);
          letter-spacing: -0.005em;
        }
        .project-meta .sub {
          font-family: 'Fraunces', Georgia, serif; font-style: italic; font-weight: 300;
          font-size: 13px; color: var(--muted);
        }
        .progress {
          height: 4px;
          background: rgba(247,239,225,0.08);
          border-radius: 999px;
          overflow: hidden;
          margin-top: 4px;
        }
        .progress-bar {
          height: 100%; border-radius: 999px;
          transition: width 0.4s ease;
        }
        .project-foot {
          display: flex; justify-content: space-between; align-items: center;
          padding: 14px 18px;
          border-top: 1px solid var(--line);
          font-family: 'JetBrains Mono', monospace;
          font-size: 10px; letter-spacing: 0.14em; color: var(--dim); font-weight: 600;
        }
        .project-foot .open { display: inline-flex; align-items: center; gap: 6px; color: var(--paper); }
        .project-foot .open:hover { color: var(--orange); }

        /* new project tile */
        .new-project {
          display: flex; flex-direction: column; align-items: center; justify-content: center; gap: 14px;
          min-height: 100%;
          padding: 32px;
          border: 1px dashed rgba(247,239,225,0.24);
          border-radius: 14px;
          background: rgba(15,12,12,0.35);
          color: var(--muted);
          cursor: pointer;
          transition: all 0.3s ease;
        }
        .new-project:hover {
          border-color: var(--orange); color: var(--paper);
          background: rgba(255,90,44,0.06);
        }
        .new-project .ico {
          width: 52px; height: 52px; border-radius: 12px;
          display: grid; place-items: center;
          background: linear-gradient(135deg, var(--orange), var(--violet));
          color: #1A0B05;
        }
        .new-project .label {
          font-family: 'DM Serif Display', serif; font-size: 22px; line-height: 1.1; color: var(--paper);
        }
        .new-project .meta {
          font-family: 'Fraunces', serif; font-style: italic; font-weight: 300; font-size: 13px;
          text-align: center; max-width: 200px;
        }

        /* templates */
        .templates-row {
          display: grid; grid-template-columns: repeat(5, minmax(180px, 1fr)); gap: 14px;
        }
        @media (max-width: 1024px) {
          .templates-row { display: flex; gap: 14px; overflow-x: auto; padding-bottom: 8px; }
          .template-card { flex: 0 0 220px; }
        }
        .template-card {
          position: relative;
          border: 1px solid var(--line);
          border-radius: 12px;
          padding: 22px 18px 18px;
          background: rgba(15,12,12,0.5);
          cursor: pointer;
          transition: transform 0.3s ease, border-color 0.3s ease;
          overflow: hidden;
        }
        .template-card::before {
          content: ''; position: absolute; inset: 0;
          opacity: 0.18; pointer-events: none;
          transition: opacity 0.3s ease;
        }
        .template-card:hover { transform: translateY(-3px); border-color: var(--line-strong); }
        .template-card:hover::before { opacity: 0.28; }
        .template-glyph {
          font-family: 'Noto Serif KR', serif;
          font-size: 36px; line-height: 1; margin-bottom: 14px;
          background-clip: text; -webkit-background-clip: text; color: transparent;
        }
        .template-name { font-family: 'DM Serif Display', serif; font-size: 17px; line-height: 1.1; margin-bottom: 4px; }
        .template-tag {
          font-family: 'Fraunces', serif; font-style: italic; font-weight: 300;
          font-size: 12px; color: var(--muted);
        }

        /* split: activity + stats */
        .sb-split {
          display: grid; grid-template-columns: 1.4fr 1fr; gap: 28px;
        }
        @media (max-width: 900px) { .sb-split { grid-template-columns: 1fr; } }
        .activity-card, .stats-card {
          border: 1px solid var(--line);
          border-radius: 14px;
          padding: 24px;
          background: rgba(15,12,12,0.5);
        }
        .activity-list { display: flex; flex-direction: column; gap: 0; }
        .activity-item {
          display: grid;
          grid-template-columns: 32px 1fr auto;
          gap: 14px;
          padding: 14px 0;
          align-items: center;
          border-bottom: 1px solid var(--line);
        }
        .activity-item:last-child { border-bottom: none; }
        .activity-ico {
          width: 32px; height: 32px; border-radius: 9px;
          display: grid; place-items: center;
          background: rgba(247,239,225,0.06);
          border: 1px solid var(--line-strong);
        }
        .activity-text .title {
          font-family: 'Geist', sans-serif; font-size: 13.5px; font-weight: 500; color: var(--paper);
        }
        .activity-text .meta {
          font-family: 'JetBrains Mono', monospace; font-size: 10px; letter-spacing: 0.1em;
          color: var(--dim); margin-top: 2px;
        }
        .activity-time {
          font-family: 'JetBrains Mono', monospace; font-size: 10px; letter-spacing: 0.18em;
          color: var(--dim); font-weight: 600;
        }

        .stats-grid {
          display: grid; grid-template-columns: 1fr 1fr; gap: 14px;
        }
        .stat-tile {
          padding: 18px;
          border: 1px solid var(--line);
          border-radius: 11px;
          background: rgba(7,7,7,0.6);
          position: relative; overflow: hidden;
        }
        .stat-tile::before {
          content: ''; position: absolute; top: -30px; right: -30px; width: 80px; height: 80px;
          border-radius: 50%; opacity: 0.18; filter: blur(20px);
        }
        .stat-tile .label {
          font-family: 'JetBrains Mono', monospace; font-size: 9px; letter-spacing: 0.24em;
          color: var(--dim); font-weight: 600;
        }
        .stat-tile .value {
          font-family: 'DM Serif Display', serif; font-size: 36px; line-height: 1;
          color: var(--paper); margin-top: 8px;
        }
        .stat-tile .sub {
          font-family: 'Fraunces', serif; font-style: italic; font-weight: 300;
          font-size: 12px; color: var(--muted); margin-top: 6px;
        }

        /* footer */
        .sb-foot {
          padding: 32px 0 12px;
          border-top: 1px solid var(--line);
          margin-top: 32px;
          display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;
          font-family: 'JetBrains Mono', monospace; font-size: 10px; letter-spacing: 0.18em;
          color: var(--dim); font-weight: 500;
        }
        .sb-foot strong { color: var(--paper); font-family: 'DM Serif Display', serif; font-weight: 400; font-size: 16px; letter-spacing: 0; margin-right: 12px; }
      `}</style>

      <div className="sb-mesh">
        <div className="sb-blob b1" />
        <div className="sb-blob b2" />
        <div className="sb-blob b3" />
      </div>
      <div className="sb-noise" />

      <nav className="sb-nav">
        <Link className="sb-brand" href="/">
          <span className="sb-mark">
            <Sparkles size={18} strokeWidth={2.4} />
          </span>
          <span style={{ display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
            <strong>Storyborn</strong>
            <span>director&rsquo;s desk</span>
          </span>
        </Link>

        <div className="sb-tabs">
          <button type="button" className="sb-tab-active">Dashboard</button>
          <Link className="sb-tab" href="/ios-landing">iOS</Link>
          <a className="sb-tab" href="#templates">Templates</a>
          <a className="sb-tab" href="#activity">Activity</a>
        </div>

        <div className="sb-actions">
          <button type="button" className="btn-ghost">
            <Search size={14} strokeWidth={2.4} /> Search
          </button>
          <Link className="btn-grad" href="/new">
            <Plus size={14} strokeWidth={2.6} /> New story
          </Link>
        </div>
      </nav>

      <div className="sb-container">
        {/* GREETING */}
        <div className="sb-greeting">
          <div>
            <div className="eyebrow">
              <span className="glyph">場</span>
              DIRECTOR&rsquo;S DESK
            </div>
            <h1>Welcome back, <em>Director.</em></h1>
            <p>
              Three stories in progress. Fourteen beats this week. The Director is rested. Pick up
              where you left off — or start something brand new.
            </p>
          </div>
          <div className="sb-clock">
            <div className="label">LOCAL · NOW</div>
            <div className="time">{time || '—:—'}</div>
          </div>
        </div>

        {/* QUICK ACTION */}
        <div className="sb-action">
          <div>
            <h2>
              <em>Speak</em> your next story.
            </h2>
            <p>
              Drop into a fresh project and start dictating. The Director listens, the panels
              render, your canon stays live across every medium.
            </p>
            <div className="sb-action-meta">
              <span className="meta-pill"><span className="dot" /> Director ready</span>
              <span className="meta-pill"><Volume2 size={10} strokeWidth={2.4} /> mic · 48 kHz</span>
              <span className="meta-pill"><Sparkles size={10} strokeWidth={2.4} /> 4 agents online</span>
            </div>
          </div>
          <Link href="/new" className="mic-fab" aria-label="Start a new story">
            <Mic size={36} strokeWidth={2.2} />
          </Link>
        </div>

        {/* IN PROGRESS */}
        <section className="sb-section" id="projects">
          <div className="sb-section-head">
            <div className="left">
              <span className="glyph">回</span>
              <span className="label">IN PROGRESS</span>
              <span className="title">Your projects</span>
            </div>
            <span className="meta">{PROJECTS.length} ACTIVE · LAST 7 DAYS</span>
          </div>

          <div className="sb-projects">
            {PROJECTS.map((p) => <ProjectTile key={p.id} project={p} />)}
            <Link href="/new" className="new-project">
              <span className="ico"><Plus size={26} strokeWidth={2.6} /></span>
              <span className="label">Start a story</span>
              <span className="meta">A blank world. Speak it into shape.</span>
            </Link>
          </div>
        </section>

        {/* TEMPLATES */}
        <section className="sb-section" id="templates">
          <div className="sb-section-head">
            <div className="left">
              <span className="glyph">型</span>
              <span className="label">START FROM A TEMPLATE</span>
              <span className="title">Pre-built worlds</span>
            </div>
            <span className="meta">5 · CURATED</span>
          </div>

          <div className="templates-row">
            {TEMPLATES.map((t) => (
              <Link key={t.id} href={`/project/new?template=${t.id}`} className="template-card" style={{
                ['--accent' as never]: t.accent,
              } as React.CSSProperties}>
                <span style={{
                  display: 'block',
                  fontFamily: "'Noto Serif KR', serif",
                  fontSize: 36, lineHeight: 1, marginBottom: 14,
                  background: `linear-gradient(135deg, ${t.accent}, #f7efe1)`,
                  WebkitBackgroundClip: 'text', backgroundClip: 'text', color: 'transparent',
                }}>{t.glyph}</span>
                <div className="template-name">{t.name}</div>
                <div className="template-tag">{t.tag}</div>
                <div style={{
                  position: 'absolute', inset: 0,
                  background: `radial-gradient(circle at 75% 0%, ${t.accent}30, transparent 65%)`,
                  pointerEvents: 'none',
                }} />
              </Link>
            ))}
          </div>
        </section>

        {/* ACTIVITY + STATS */}
        <section className="sb-section" id="activity">
          <div className="sb-section-head">
            <div className="left">
              <span className="glyph">録</span>
              <span className="label">SESSION · LIVE</span>
              <span className="title">Activity & stats</span>
            </div>
            <span className="meta">UPDATED · {time || '—:—'}</span>
          </div>

          <div className="sb-split">
            <div className="activity-card">
              <div className="activity-list">
                {ACTIVITY.map((a, i) => <ActivityRow key={i} item={a} />)}
              </div>
            </div>

            <div className="stats-card">
              <div className="stats-grid">
                {STATS.map((s) => (
                  <div className="stat-tile" key={s.label}>
                    <div style={{
                      position: 'absolute', top: -30, right: -30, width: 80, height: 80,
                      borderRadius: '50%', background: s.accent, opacity: 0.18, filter: 'blur(20px)',
                    }} />
                    <div className="label" style={{ color: s.accent }}>{s.label}</div>
                    <div className="value">{s.value}</div>
                    <div className="sub">{s.sub}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <div className="sb-foot">
          <div>
            <strong>Storyborn</strong>
            director&rsquo;s desk · 2026
          </div>
          <div style={{ display: 'flex', gap: 18 }}>
            <Link href="/">LANDING</Link>
            <Link href="/ios-landing">iOS</Link>
            <a href="#projects">PROJECTS</a>
            <a href="#templates">TEMPLATES</a>
          </div>
        </div>
      </div>
    </main>
  );
}

/* ---------------- subcomponents ---------------- */

function ProjectTile({ project }: { project: ProjectCard }) {
  const pct = Math.round((project.beatsDone / project.beatsTotal) * 100);
  return (
    <Link href={`/project/${project.id}`} className="project-card">
      <div className="project-cover" style={{ background: project.cover }}>
        <div className="glow" />
        <div className="ornament">{project.glyph}</div>
        <div className="badge"><span className="dot" /> {project.format}</div>
      </div>
      <div className="project-meta">
        <div className="title">{project.title}</div>
        <div className="sub">{project.subtitle}</div>
        <div className="progress">
          <div
            className="progress-bar"
            style={{
              width: `${pct}%`,
              background: `linear-gradient(90deg, ${project.accent}, #f7efe1)`,
            }}
          />
        </div>
      </div>
      <div className="project-foot">
        <span><Clock size={11} strokeWidth={2.4} style={{ display: 'inline', verticalAlign: '-2px', marginRight: 6 }} />{project.lastEdited}</span>
        <span>{project.beatsDone} / {project.beatsTotal} BEATS</span>
        <span className="open">OPEN <ArrowUpRight size={11} strokeWidth={2.6} /></span>
      </div>
    </Link>
  );
}

function ActivityRow({ item }: { item: Activity }) {
  const Icon =
    item.kind === 'retcon' ? GitBranch :
    item.kind === 'panel'  ? ImagePlus :
    item.kind === 'voice'  ? Mic        : Film;
  return (
    <div className="activity-item">
      <span className="activity-ico" style={{ color: item.accent, borderColor: `${item.accent}55` }}>
        <Icon size={14} strokeWidth={2.2} />
      </span>
      <div className="activity-text">
        <div className="title">{item.title}</div>
        <div className="meta">{item.meta}</div>
      </div>
      <div className="activity-time">{item.time}</div>
    </div>
  );
}
