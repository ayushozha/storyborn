'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Activity,
  ArrowRight,
  BookOpen,
  Clapperboard,
  Film,
  GitBranch,
  ImagePlus,
  Mic,
  Play,
  Radio,
  Sparkles,
  Volume2,
  Zap
} from 'lucide-react';

const ROTATING_MEDIUMS = ['manhwa', 'film', 'novel', 'game', 'anime'];

const AGENTS = [
  ['Director', 'voice intent locked'],
  ['World', 'Neo Seoul canon active'],
  ['Character', 'sister reveal synced'],
  ['Panel', '4 frames rendering'],
  ['Voice', 'cast lines prepared'],
  ['Canon', 'version history saved']
];

const FORMATS = [
  {
    name: 'Manhwa',
    label: 'rain, ink, closeups',
    image: '/demo/1.png',
    icon: ImagePlus
  },
  {
    name: 'Film',
    label: 'camera, timing, trailer',
    image: '/demo/2.png',
    icon: Film
  },
  {
    name: 'Canon',
    label: 'memory, retcons, lineage',
    image: '/demo/3.png',
    icon: GitBranch
  },
  {
    name: 'World',
    label: 'rules, factions, locations',
    image: '/demo/4.png',
    icon: BookOpen
  }
];

export default function StorybornLanding() {
  const [mediumIndex, setMediumIndex] = useState(0);
  const activeMedium = ROTATING_MEDIUMS[mediumIndex];
  const agentRows = useMemo(() => [...AGENTS, ...AGENTS], []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setMediumIndex((current) => (current + 1) % ROTATING_MEDIUMS.length);
    }, 2200);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <main className="sb-cinema">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Serif+Display:ital@0;1&family=Fraunces:opsz,wght,SOFT@9..144,300..700,30&family=Geist:wght@300;400;500;600;700;800&family=JetBrains+Mono:wght@400;500;700&display=swap');

        .sb-cinema {
          --paper: #f7efe1;
          --ink: #11100f;
          --muted: rgba(247, 239, 225, 0.68);
          --dim: rgba(247, 239, 225, 0.42);
          --line: rgba(247, 239, 225, 0.14);
          --line-strong: rgba(247, 239, 225, 0.28);
          --orange: #ff5a2c;
          --gold: #f4b85b;
          --violet: #8f75ff;
          --cyan: #69e7ff;
          --green: #80efb4;
          min-height: 100vh;
          overflow-x: hidden;
          background: #070707;
          color: var(--paper);
          font-family: "Geist", system-ui, sans-serif;
        }

        .sb-cinema * {
          box-sizing: border-box;
        }

        .sb-noise {
          position: fixed;
          inset: 0;
          z-index: 5;
          pointer-events: none;
          opacity: 0.08;
          mix-blend-mode: overlay;
          background-image: url("data:image/svg+xml;utf8,<svg viewBox='0 0 320 320' xmlns='http://www.w3.org/2000/svg'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='3'/></filter><rect width='100%25' height='100%25' filter='url(%23n)'/></svg>");
        }

        .sb-nav {
          position: fixed;
          top: 20px;
          left: 50%;
          z-index: 20;
          width: min(1160px, calc(100% - 40px));
          transform: translateX(-50%);
          display: grid;
          grid-template-columns: minmax(210px, 1fr) auto minmax(210px, 1fr);
          gap: 16px;
          align-items: center;
          padding: 10px 12px 10px 16px;
          border: 1px solid rgba(247, 239, 225, 0.16);
          border-radius: 8px;
          background: rgba(10, 9, 9, 0.66);
          backdrop-filter: blur(22px) saturate(130%);
          box-shadow: 0 22px 80px rgba(0, 0, 0, 0.32);
        }

        .sb-brand {
          display: flex;
          align-items: center;
          gap: 10px;
          min-width: 0;
          text-decoration: none;
          color: var(--paper);
        }

        .sb-mark {
          display: grid;
          width: 34px;
          height: 34px;
          place-items: center;
          border-radius: 6px;
          background:
            linear-gradient(135deg, var(--orange), var(--violet));
          color: #080707;
        }

        .sb-brand strong {
          display: block;
          font-family: "DM Serif Display", Georgia, serif;
          font-size: 22px;
          font-weight: 400;
          line-height: 1;
        }

        .sb-brand span:last-child {
          color: var(--dim);
          display: block;
          font-family: "Fraunces", Georgia, serif;
          font-size: 12px;
          font-style: italic;
          line-height: 1.15;
          margin-top: 2px;
        }

        .sb-nav-links {
          display: flex;
          justify-content: center;
          gap: 6px;
        }

        .sb-nav-links a,
        .sb-ghost,
        .sb-primary {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-height: 40px;
          border-radius: 6px;
          font-family: "Geist", system-ui, sans-serif;
          font-size: 13px;
          font-weight: 700;
          text-decoration: none;
          transition: transform 180ms ease, border-color 180ms ease, background 180ms ease, color 180ms ease;
        }

        .sb-nav-links a {
          color: rgba(247, 239, 225, 0.7);
          padding: 0 12px;
        }

        .sb-nav-links a:hover {
          color: var(--paper);
          background: rgba(247, 239, 225, 0.08);
        }

        .sb-nav-actions {
          display: flex;
          justify-content: flex-end;
          gap: 8px;
        }

        .sb-ghost {
          color: var(--paper);
          border: 1px solid rgba(247, 239, 225, 0.18);
          background: rgba(247, 239, 225, 0.05);
          padding: 0 14px;
        }

        .sb-primary {
          color: #140b07;
          border: 1px solid rgba(255, 90, 44, 0.9);
          background: linear-gradient(135deg, #ffb15f, var(--orange));
          box-shadow: 0 18px 48px rgba(255, 90, 44, 0.25);
          padding: 0 16px;
        }

        .sb-ghost:hover,
        .sb-primary:hover {
          transform: translateY(-2px);
        }

        .sb-hero {
          position: relative;
          min-height: 88vh;
          display: grid;
          align-items: end;
          isolation: isolate;
          overflow: hidden;
          padding: 128px 40px 54px;
        }

        .sb-hero::before {
          content: "";
          position: absolute;
          inset: 0;
          z-index: -3;
          background:
            linear-gradient(90deg, rgba(7, 7, 7, 0.94) 0%, rgba(7, 7, 7, 0.72) 34%, rgba(7, 7, 7, 0.16) 66%, rgba(7, 7, 7, 0.82) 100%),
            linear-gradient(180deg, rgba(7, 7, 7, 0.22) 0%, rgba(7, 7, 7, 0.92) 100%),
            url('/demo/2.png') center / cover;
          animation: sb-kenburns 18s ease-in-out infinite alternate;
        }

        .sb-hero::after {
          content: "";
          position: absolute;
          inset: 0;
          z-index: -2;
          pointer-events: none;
          background:
            linear-gradient(90deg, rgba(105, 231, 255, 0.08) 1px, transparent 1px),
            linear-gradient(0deg, rgba(247, 239, 225, 0.045) 1px, transparent 1px),
            radial-gradient(ellipse at 72% 34%, rgba(143, 117, 255, 0.18), transparent 42%),
            radial-gradient(ellipse at 22% 78%, rgba(255, 90, 44, 0.14), transparent 42%);
          background-size: 56px 56px, 56px 56px, auto, auto;
          mask-image: linear-gradient(180deg, rgba(0, 0, 0, 0.8), rgba(0, 0, 0, 0.2));
        }

        .sb-hero-inner {
          width: min(1260px, 100%);
          margin: 0 auto;
          display: grid;
          grid-template-columns: minmax(0, 0.95fr) minmax(380px, 0.7fr);
          gap: 48px;
          align-items: end;
          padding-bottom: 78px;
        }

        .sb-kicker {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          width: fit-content;
          padding: 8px 11px;
          border: 1px solid rgba(247, 239, 225, 0.16);
          border-radius: 6px;
          background: rgba(8, 8, 9, 0.58);
          color: var(--gold);
          font-family: "JetBrains Mono", ui-monospace, monospace;
          font-size: 11px;
          font-weight: 700;
          backdrop-filter: blur(14px);
        }

        .sb-kicker i,
        .sb-live i,
        .sb-agent-dot,
        .sb-sync-dot {
          width: 7px;
          height: 7px;
          flex: 0 0 auto;
          border-radius: 99px;
          background: var(--orange);
          box-shadow: 0 0 16px rgba(255, 90, 44, 0.9);
        }

        .sb-title {
          max-width: 820px;
          margin: 20px 0 0;
          font-family: "DM Serif Display", Georgia, serif;
          font-size: 92px;
          font-weight: 400;
          line-height: 0.92;
          color: var(--paper);
          text-wrap: balance;
        }

        .sb-title span {
          color: transparent;
          background: linear-gradient(135deg, #ffefc6, var(--gold), var(--orange), #ff6eb6);
          background-size: 180% auto;
          -webkit-background-clip: text;
          background-clip: text;
          font-style: italic;
          animation: sb-text-light 5.5s linear infinite;
        }

        .sb-subtitle {
          max-width: 650px;
          margin: 24px 0 0;
          color: rgba(247, 239, 225, 0.8);
          font-family: "Fraunces", Georgia, serif;
          font-size: 20px;
          font-style: italic;
          font-weight: 300;
          line-height: 1.55;
        }

        .sb-actions {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          margin-top: 34px;
        }

        .sb-hero-proof {
          display: grid;
          grid-template-columns: repeat(3, minmax(0, 1fr));
          gap: 10px;
          max-width: 620px;
          margin-top: 38px;
        }

        .sb-proof-item {
          min-height: 86px;
          border: 1px solid rgba(247, 239, 225, 0.12);
          border-radius: 8px;
          background: rgba(7, 7, 7, 0.56);
          backdrop-filter: blur(16px);
          padding: 13px;
        }

        .sb-proof-item strong {
          display: block;
          color: var(--paper);
          font-size: 20px;
          line-height: 1;
        }

        .sb-proof-item span {
          display: block;
          color: var(--dim);
          font-size: 12px;
          line-height: 1.35;
          margin-top: 8px;
        }

        .sb-director-console {
          position: relative;
          align-self: stretch;
          min-height: 548px;
          border: 1px solid rgba(247, 239, 225, 0.16);
          border-radius: 8px;
          background:
            linear-gradient(180deg, rgba(247, 239, 225, 0.09), rgba(247, 239, 225, 0.035)),
            rgba(6, 6, 8, 0.72);
          backdrop-filter: blur(24px) saturate(130%);
          box-shadow: 0 34px 110px rgba(0, 0, 0, 0.42);
          overflow: hidden;
          transform: translateY(12px);
        }

        .sb-director-console::before {
          content: "";
          position: absolute;
          inset: 0;
          pointer-events: none;
          background:
            linear-gradient(115deg, transparent 0 32%, rgba(255, 255, 255, 0.18) 42%, transparent 52%),
            repeating-linear-gradient(0deg, rgba(255, 255, 255, 0.035) 0 1px, transparent 1px 8px);
          transform: translateX(-80%);
          animation: sb-sheen 5.8s ease-in-out infinite;
          z-index: 5;
        }

        .sb-console-top {
          display: flex;
          justify-content: space-between;
          align-items: center;
          padding: 18px;
          position: relative;
          z-index: 6;
        }

        .sb-console-top span:first-child,
        .sb-console-caption,
        .sb-agent-row span,
        .sb-panel-label,
        .sb-canon-small,
        .sb-section-kicker {
          font-family: "JetBrains Mono", ui-monospace, monospace;
          font-size: 11px;
          font-weight: 700;
          color: var(--dim);
        }

        .sb-live {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          min-height: 32px;
          padding: 0 10px;
          border: 1px solid rgba(255, 90, 44, 0.36);
          border-radius: 99px;
          background: rgba(255, 90, 44, 0.12);
          color: var(--orange);
          font-family: "JetBrains Mono", ui-monospace, monospace;
          font-size: 11px;
          font-weight: 700;
        }

        .sb-avatar-stage {
          position: relative;
          height: 250px;
          margin: 0 18px;
          border: 1px solid rgba(105, 231, 255, 0.16);
          border-radius: 8px;
          overflow: hidden;
          background:
            radial-gradient(ellipse at 50% 34%, rgba(143, 117, 255, 0.32), transparent 40%),
            linear-gradient(180deg, #120f20, #050507);
        }

        .sb-avatar-stage::before {
          content: "";
          position: absolute;
          inset: 0;
          background:
            linear-gradient(90deg, rgba(105, 231, 255, 0.05) 1px, transparent 1px),
            linear-gradient(0deg, rgba(247, 239, 225, 0.035) 1px, transparent 1px);
          background-size: 18px 18px;
          opacity: 0.75;
        }

        .sb-avatar-body {
          position: absolute;
          left: 50%;
          bottom: -18px;
          width: 260px;
          height: 190px;
          transform: translateX(-50%);
          border-radius: 130px 130px 0 0;
          background:
            linear-gradient(90deg, transparent, rgba(143, 117, 255, 0.18), transparent),
            #090811;
          box-shadow:
            0 0 80px rgba(143, 117, 255, 0.25),
            inset 0 1px 0 rgba(255, 255, 255, 0.05);
        }

        .sb-avatar-head {
          position: absolute;
          left: 50%;
          bottom: 92px;
          width: 104px;
          height: 124px;
          transform: translateX(-50%);
          border-radius: 60% 60% 48% 48%;
          background:
            radial-gradient(circle at 38% 43%, var(--violet) 0 3px, transparent 4px),
            radial-gradient(circle at 64% 43%, var(--violet) 0 3px, transparent 4px),
            linear-gradient(180deg, #2d2252, #151020);
          animation: sb-avatar-breathe 4s ease-in-out infinite;
        }

        .sb-avatar-head::after {
          content: "";
          position: absolute;
          left: 35%;
          right: 25%;
          bottom: 35px;
          height: 8px;
          border-bottom: 2px solid rgba(143, 117, 255, 0.78);
          border-radius: 50%;
        }

        .sb-avatar-ring {
          position: absolute;
          left: 50%;
          top: 44%;
          width: 190px;
          height: 190px;
          border: 1px solid rgba(143, 117, 255, 0.42);
          border-radius: 50%;
          transform: translate(-50%, -50%);
          animation: sb-ring 2.4s ease-in-out infinite;
        }

        .sb-avatar-ring.two {
          width: 250px;
          height: 250px;
          border-color: rgba(105, 231, 255, 0.26);
          animation-delay: 0.65s;
        }

        .sb-console-metrics {
          display: grid;
          grid-template-columns: 1fr auto;
          gap: 14px;
          align-items: center;
          padding: 18px;
        }

        .sb-onair {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          width: fit-content;
          min-height: 36px;
          padding: 0 12px;
          border: 1px solid rgba(255, 90, 44, 0.26);
          border-radius: 99px;
          background: rgba(255, 90, 44, 0.08);
          color: var(--orange);
          font-family: "JetBrains Mono", ui-monospace, monospace;
          font-size: 11px;
          font-weight: 700;
        }

        .sb-wave {
          display: flex;
          gap: 3px;
          align-items: center;
          height: 34px;
          color: var(--orange);
        }

        .sb-wave i {
          width: 3px;
          border-radius: 2px;
          background: currentColor;
          transform-origin: center;
          animation: sb-wave 1.05s ease-in-out infinite;
        }

        .sb-transcript {
          margin: 0 18px 18px;
          min-height: 104px;
          border: 1px solid rgba(143, 117, 255, 0.2);
          border-radius: 8px;
          background:
            linear-gradient(135deg, rgba(143, 117, 255, 0.1), rgba(255, 90, 44, 0.04)),
            rgba(247, 239, 225, 0.04);
          padding: 15px;
        }

        .sb-transcript strong {
          color: #b8adff;
          display: block;
          font-family: "JetBrains Mono", ui-monospace, monospace;
          font-size: 11px;
          margin-bottom: 9px;
        }

        .sb-transcript p {
          margin: 0;
          color: rgba(247, 239, 225, 0.88);
          font-family: "Fraunces", Georgia, serif;
          font-size: 20px;
          font-style: italic;
          font-weight: 300;
          line-height: 1.35;
        }

        .sb-panel-stack {
          position: absolute;
          right: -24px;
          bottom: 156px;
          width: 210px;
          display: grid;
          gap: 8px;
          z-index: 7;
        }

        .sb-mini-panel {
          height: 78px;
          border: 1px solid rgba(247, 239, 225, 0.18);
          border-radius: 6px;
          overflow: hidden;
          background: #050507;
          box-shadow: 0 12px 38px rgba(0, 0, 0, 0.45);
          transform: rotate(-2deg);
          animation: sb-float-panel 5.5s ease-in-out infinite;
        }

        .sb-mini-panel:nth-child(2) {
          margin-left: 28px;
          transform: rotate(3deg);
          animation-delay: 0.5s;
        }

        .sb-mini-panel:nth-child(3) {
          margin-left: 10px;
          transform: rotate(-1deg);
          animation-delay: 1s;
        }

        .sb-mini-panel img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          opacity: 0.9;
        }

        .sb-agent-ribbon {
          position: absolute;
          left: 40px;
          right: 40px;
          bottom: 24px;
          z-index: 4;
          overflow: hidden;
          border-top: 1px solid rgba(247, 239, 225, 0.12);
          border-bottom: 1px solid rgba(247, 239, 225, 0.12);
          background: rgba(7, 7, 7, 0.5);
          backdrop-filter: blur(18px);
        }

        .sb-agent-track {
          display: flex;
          width: max-content;
          animation: sb-marquee 30s linear infinite;
        }

        .sb-agent-row {
          display: inline-flex;
          align-items: center;
          gap: 10px;
          min-height: 50px;
          padding: 0 28px;
          border-right: 1px solid rgba(247, 239, 225, 0.08);
          color: var(--paper);
          white-space: nowrap;
        }

        .sb-agent-row strong {
          color: var(--paper);
          font-size: 14px;
        }

        .sb-agent-row span {
          color: var(--dim);
          font-size: 12px;
        }

        .sb-section {
          position: relative;
          padding: 88px 40px;
          background:
            linear-gradient(180deg, #080808, #0f0d0b);
          overflow: hidden;
        }

        .sb-section.light {
          background:
            linear-gradient(180deg, #15110d, #090909);
        }

        .sb-section-inner {
          width: min(1260px, 100%);
          margin: 0 auto;
        }

        .sb-section-kicker {
          color: var(--orange);
          margin-bottom: 12px;
        }

        .sb-section-title {
          max-width: 760px;
          margin: 0;
          font-family: "DM Serif Display", Georgia, serif;
          font-size: 62px;
          font-weight: 400;
          line-height: 0.98;
          color: var(--paper);
          text-wrap: balance;
        }

        .sb-section-copy {
          max-width: 660px;
          margin: 18px 0 0;
          color: rgba(247, 239, 225, 0.72);
          font-family: "Fraunces", Georgia, serif;
          font-size: 18px;
          font-style: italic;
          font-weight: 300;
          line-height: 1.55;
        }

        .sb-format-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 12px;
          margin-top: 42px;
        }

        .sb-format-card {
          position: relative;
          min-height: 390px;
          border: 1px solid rgba(247, 239, 225, 0.13);
          border-radius: 8px;
          overflow: hidden;
          background: #0b0b0d;
          transform: translateY(0);
          transition: transform 220ms ease, border-color 220ms ease;
        }

        .sb-format-card:hover {
          transform: translateY(-6px);
          border-color: rgba(255, 90, 44, 0.42);
        }

        .sb-format-card img {
          position: absolute;
          inset: 0;
          width: 100%;
          height: 100%;
          object-fit: cover;
          opacity: 0.72;
          transform: scale(1.03);
          transition: transform 360ms ease, opacity 220ms ease;
        }

        .sb-format-card:hover img {
          opacity: 0.92;
          transform: scale(1.08);
        }

        .sb-format-card::after {
          content: "";
          position: absolute;
          inset: 0;
          background:
            linear-gradient(180deg, rgba(5, 5, 6, 0.12), rgba(5, 5, 6, 0.9)),
            linear-gradient(90deg, rgba(255, 90, 44, 0.18), transparent);
        }

        .sb-format-content {
          position: absolute;
          left: 18px;
          right: 18px;
          bottom: 18px;
          z-index: 2;
        }

        .sb-format-content svg {
          color: var(--orange);
          margin-bottom: 18px;
        }

        .sb-format-content strong {
          display: block;
          font-family: "DM Serif Display", Georgia, serif;
          font-size: 34px;
          font-weight: 400;
          line-height: 1;
        }

        .sb-format-content span {
          display: block;
          color: var(--muted);
          font-family: "Fraunces", Georgia, serif;
          font-size: 14px;
          font-style: italic;
          margin-top: 7px;
        }

        .sb-retcon {
          display: grid;
          grid-template-columns: minmax(0, 1fr) minmax(380px, 0.82fr);
          gap: 26px;
          align-items: stretch;
          margin-top: 44px;
        }

        .sb-retcon-image {
          min-height: 440px;
          border: 1px solid rgba(247, 239, 225, 0.13);
          border-radius: 8px;
          overflow: hidden;
          position: relative;
        }

        .sb-retcon-image img {
          width: 100%;
          height: 100%;
          object-fit: cover;
          display: block;
        }

        .sb-retcon-image::after {
          content: "";
          position: absolute;
          inset: 0;
          background:
            linear-gradient(90deg, rgba(105, 231, 255, 0.16), transparent 34%, rgba(255, 90, 44, 0.18)),
            repeating-linear-gradient(0deg, rgba(255, 255, 255, 0.05) 0 1px, transparent 1px 7px);
          mix-blend-mode: screen;
          opacity: 0.65;
        }

        .sb-retcon-board {
          display: grid;
          align-content: center;
          gap: 18px;
          border: 1px solid rgba(247, 239, 225, 0.13);
          border-radius: 8px;
          background:
            linear-gradient(135deg, rgba(143, 117, 255, 0.12), rgba(255, 90, 44, 0.06)),
            rgba(247, 239, 225, 0.035);
          padding: 28px;
        }

        .sb-canon-small {
          color: var(--violet);
        }

        .sb-retcon-board s,
        .sb-retcon-board strong {
          display: block;
          font-family: "DM Serif Display", Georgia, serif;
          font-size: 42px;
          font-weight: 400;
          line-height: 1.02;
        }

        .sb-retcon-board s {
          color: rgba(247, 239, 225, 0.38);
        }

        .sb-retcon-board strong {
          color: var(--paper);
          font-style: italic;
        }

        .sb-sync-list {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 14px;
        }

        .sb-sync-list span {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          min-height: 30px;
          padding: 0 10px;
          border: 1px solid rgba(247, 239, 225, 0.12);
          border-radius: 99px;
          color: var(--muted);
          font-size: 12px;
        }

        .sb-sync-dot {
          width: 6px;
          height: 6px;
          background: var(--violet);
          box-shadow: 0 0 14px rgba(143, 117, 255, 0.86);
        }

        .sb-final-cta {
          min-height: 420px;
          display: grid;
          place-items: center;
          text-align: center;
          background:
            linear-gradient(180deg, rgba(8, 8, 8, 0.1), rgba(8, 8, 8, 0.84)),
            url('/demo/1.png') center / cover;
          position: relative;
          padding: 80px 40px;
        }

        .sb-final-cta::before {
          content: "";
          position: absolute;
          inset: 0;
          background: radial-gradient(ellipse at center, rgba(7, 7, 7, 0.22), rgba(7, 7, 7, 0.92));
        }

        .sb-final-content {
          position: relative;
          width: min(760px, 100%);
        }

        .sb-mic-button {
          display: inline-grid;
          width: 74px;
          height: 74px;
          place-items: center;
          border: 1px solid rgba(255, 90, 44, 0.45);
          border-radius: 50%;
          background: rgba(255, 90, 44, 0.12);
          color: var(--orange);
          box-shadow: 0 0 55px rgba(255, 90, 44, 0.34);
          animation: sb-mic-pulse 2s ease-in-out infinite;
          margin-bottom: 22px;
        }

        .sb-final-content h2 {
          margin: 0;
          font-family: "DM Serif Display", Georgia, serif;
          font-size: 70px;
          font-weight: 400;
          line-height: 0.98;
        }

        .sb-final-content p {
          margin: 18px auto 0;
          max-width: 610px;
          color: var(--muted);
          font-family: "Fraunces", Georgia, serif;
          font-size: 18px;
          font-style: italic;
          line-height: 1.55;
        }

        .sb-footer {
          display: flex;
          justify-content: space-between;
          gap: 18px;
          padding: 28px 40px;
          border-top: 1px solid rgba(247, 239, 225, 0.1);
          background: #070707;
          color: var(--dim);
          font-size: 13px;
        }

        .sb-footer a {
          color: var(--dim);
          text-decoration: none;
        }

        .sb-footer a:hover {
          color: var(--paper);
        }

        @keyframes sb-kenburns {
          from { transform: scale(1); }
          to { transform: scale(1.05); }
        }

        @keyframes sb-text-light {
          from { background-position: 0% 50%; }
          to { background-position: 180% 50%; }
        }

        @keyframes sb-sheen {
          0%, 24% { transform: translateX(-90%); opacity: 0; }
          38% { opacity: 0.82; }
          58%, 100% { transform: translateX(90%); opacity: 0; }
        }

        @keyframes sb-avatar-breathe {
          0%, 100% { transform: translateX(-50%) translateY(0); }
          50% { transform: translateX(-50%) translateY(-7px); }
        }

        @keyframes sb-ring {
          0%, 100% { opacity: 0.2; transform: translate(-50%, -50%) scale(0.94); }
          50% { opacity: 0.8; transform: translate(-50%, -50%) scale(1.04); }
        }

        @keyframes sb-wave {
          0%, 100% { transform: scaleY(0.25); }
          50% { transform: scaleY(1); }
        }

        @keyframes sb-float-panel {
          0%, 100% { transform: translateY(0) rotate(-2deg); }
          50% { transform: translateY(-9px) rotate(1deg); }
        }

        @keyframes sb-marquee {
          from { transform: translateX(0); }
          to { transform: translateX(-50%); }
        }

        @keyframes sb-mic-pulse {
          0%, 100% { transform: scale(1); box-shadow: 0 0 44px rgba(255, 90, 44, 0.25); }
          50% { transform: scale(1.05); box-shadow: 0 0 74px rgba(255, 90, 44, 0.42); }
        }

        @media (max-width: 1080px) {
          .sb-nav {
            grid-template-columns: 1fr auto;
          }

          .sb-nav-links {
            display: none;
          }

          .sb-hero-inner,
          .sb-retcon {
            grid-template-columns: 1fr;
          }

          .sb-director-console {
            min-height: 500px;
          }

          .sb-title {
            font-size: 66px;
          }

          .sb-hero-inner {
            padding-bottom: 96px;
          }

          .sb-format-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
          }
        }

        @media (max-width: 700px) {
          .sb-nav {
            width: calc(100% - 24px);
            top: 12px;
            grid-template-columns: 1fr;
          }

          .sb-nav-actions {
            justify-content: stretch;
          }

          .sb-nav-actions a {
            flex: 1;
          }

          .sb-hero {
            min-height: auto;
            padding: 166px 16px 34px;
          }

          .sb-hero-inner {
            padding-bottom: 0;
          }

          .sb-title {
            font-size: 46px;
          }

          .sb-subtitle {
            font-size: 17px;
          }

          .sb-hero-proof,
          .sb-format-grid {
            grid-template-columns: 1fr;
          }

          .sb-director-console {
            min-height: 540px;
          }

          .sb-panel-stack {
            display: none;
          }

          .sb-agent-ribbon {
            left: 16px;
            right: 16px;
          }

          .sb-section {
            padding: 62px 16px;
          }

          .sb-section-title,
          .sb-final-content h2 {
            font-size: 42px;
          }

          .sb-retcon-board s,
          .sb-retcon-board strong {
            font-size: 32px;
          }

          .sb-footer {
            flex-direction: column;
            padding: 24px 16px;
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .sb-cinema *,
          .sb-cinema *::before,
          .sb-cinema *::after {
            animation-duration: 1ms !important;
            animation-iteration-count: 1 !important;
            scroll-behavior: auto !important;
            transition-duration: 1ms !important;
          }
        }
      `}</style>

      <div className="sb-noise" aria-hidden />

      <nav className="sb-nav" aria-label="Storyborn navigation">
        <Link className="sb-brand" href="/">
          <span className="sb-mark">
            <Sparkles size={18} />
          </span>
          <span>
            <strong>Storyborn</strong>
            <span>real-time cinematic world engine</span>
          </span>
        </Link>

        <div className="sb-nav-links">
          <Link href="/dashboard">Studio</Link>
          <Link href="/demo">Demo</Link>
          <a href="#formats">Formats</a>
          <a href="#canon">Canon</a>
        </div>

        <div className="sb-nav-actions">
          <Link className="sb-ghost" href="/demo">
            <Play size={15} />
            Demo
          </Link>
          <Link className="sb-primary" href="/dashboard">
            Open Studio
            <ArrowRight size={15} />
          </Link>
        </div>
      </nav>

      <section className="sb-hero">
        <div className="sb-hero-inner">
          <div>
            <div className="sb-kicker">
              <i />
              LIVE DIRECTOR SYSTEM
            </div>
            <h1 className="sb-title">
              Speak a world into <span>{activeMedium}</span>.
            </h1>
            <p className="sb-subtitle">
              STORYBORN turns conversation into cinematic canon. The director listens, agents build,
              panels render, voices perform, and the world remembers every change.
            </p>

            <div className="sb-actions">
              <Link className="sb-primary" href="/dashboard">
                <Mic size={16} />
                Start directing
              </Link>
              <Link className="sb-ghost" href="/demo">
                <Clapperboard size={16} />
                Watch the stage demo
              </Link>
            </div>

            <div className="sb-hero-proof" aria-label="Storyborn proof points">
              <div className="sb-proof-item">
                <strong>voice</strong>
                <span>natural direction instead of prompt boxes</span>
              </div>
              <div className="sb-proof-item">
                <strong>canon</strong>
                <span>versioned memory for worlds and retcons</span>
              </div>
              <div className="sb-proof-item">
                <strong>crew</strong>
                <span>agents building story, panels, voice, and video</span>
              </div>
            </div>
          </div>

          <DirectorConsole />
        </div>

        <div className="sb-agent-ribbon" aria-label="Live production pipeline">
          <div className="sb-agent-track">
            {agentRows.map(([agent, status], index) => (
              <div className="sb-agent-row" key={`${agent}-${index}`}>
                <span className="sb-agent-dot" />
                <strong>{agent}</strong>
                <span>{status}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="sb-section" id="formats">
        <div className="sb-section-inner">
          <p className="sb-section-kicker">ONE CANON - MANY SURFACES</p>
          <h2 className="sb-section-title">The same story can become a panel, a shot, a chapter, or a playable beat.</h2>
          <p className="sb-section-copy">
            These are real visual assets from the Storyborn demo pipeline, used as the landing page's
            production texture instead of abstract decoration.
          </p>

          <div className="sb-format-grid">
            {FORMATS.map((format) => {
              const Icon = format.icon;
              return (
                <article className="sb-format-card" key={format.name}>
                  <img src={format.image} alt={`${format.name} preview generated by Storyborn`} />
                  <div className="sb-format-content">
                    <Icon size={24} />
                    <strong>{format.name}</strong>
                    <span>{format.label}</span>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      <section className="sb-section light" id="canon">
        <div className="sb-section-inner">
          <p className="sb-section-kicker">THE INTERRUPT MOMENT</p>
          <h2 className="sb-section-title">Say one sentence, and the world rewrites itself live.</h2>
          <p className="sb-section-copy">
            The strongest Storyborn moment is interruption: the judge changes canon, the agents
            update the relationship graph, and the final panels regenerate around the new truth.
          </p>

          <div className="sb-retcon">
            <figure className="sb-retcon-image">
              <img src="/demo/5.png" alt="Storyborn retcon scene generated as a cinematic manhwa panel" />
            </figure>

            <aside className="sb-retcon-board">
              <p className="sb-canon-small">CANON RETCON - LIVE</p>
              <s>Rival is the villain.</s>
              <strong>Rival is secretly his sister.</strong>
              <div className="sb-sync-list" aria-label="Canon propagation">
                {['panel 03', 'panel 04', 'cast', 'relationship graph', 'voice lines', 'world bible'].map((item) => (
                  <span key={item}>
                    <i className="sb-sync-dot" />
                    {item}
                  </span>
                ))}
              </div>
            </aside>
          </div>
        </div>
      </section>

      <section className="sb-final-cta">
        <div className="sb-final-content">
          <span className="sb-mic-button" aria-hidden>
            <Radio size={32} />
          </span>
          <h2>The user becomes the director.</h2>
          <p>
            The AI becomes the cast and crew. The story becomes alive. Open the studio and speak the
            first beat.
          </p>
          <div className="sb-actions" style={{ justifyContent: 'center' }}>
            <Link className="sb-primary" href="/dashboard">
              <Zap size={16} />
              Open Studio
            </Link>
            <Link className="sb-ghost" href="/demo">
              <Play size={16} />
              Run demo
            </Link>
          </div>
        </div>
      </section>

      <footer className="sb-footer">
        <span>STORYBORN - cinematic world engine</span>
        <span>
          <Link href="/dashboard">Studio</Link> / <Link href="/demo">Demo</Link> / <Link href="/ios-landing">iOS</Link>
        </span>
      </footer>
    </main>
  );
}

function DirectorConsole() {
  return (
    <aside className="sb-director-console" aria-label="Live AI Director console">
      <div className="sb-console-top">
        <span>DIRECTOR - GEON</span>
        <span className="sb-live">
          <i />
          LIVE
        </span>
      </div>

      <div className="sb-avatar-stage">
        <div className="sb-avatar-ring" />
        <div className="sb-avatar-ring two" />
        <div className="sb-avatar-body" />
        <div className="sb-avatar-head" />
      </div>

      <div className="sb-console-metrics">
        <span className="sb-onair">
          <i className="sb-agent-dot" />
          ON AIR
        </span>
        <Waveform />
      </div>

      <div className="sb-transcript">
        <strong>DIRECTOR - TRANSCRIPT</strong>
        <p>&quot;Beautiful. I hear cyberpunk tragedy, fallen royalty, and spiritual revenge.&quot;</p>
      </div>

      <div className="sb-panel-stack" aria-hidden>
        <div className="sb-mini-panel">
          <img src="/demo/3.png" alt="" />
        </div>
        <div className="sb-mini-panel">
          <img src="/demo/4.png" alt="" />
        </div>
        <div className="sb-mini-panel">
          <img src="/demo/6.png" alt="" />
        </div>
      </div>
    </aside>
  );
}

function Waveform() {
  const heights = [8, 19, 26, 12, 31, 14, 24, 10, 18, 32, 15, 27];
  return (
    <div className="sb-wave" aria-hidden>
      {heights.map((height, index) => (
        <i key={`${height}-${index}`} style={{ height, animationDelay: `${index * 0.07}s` }} />
      ))}
    </div>
  );
}
