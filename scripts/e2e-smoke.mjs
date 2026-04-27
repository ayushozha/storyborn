// scripts/e2e-smoke.mjs
// End-to-end WS smoke test that drives the real voice server with a real
// story direction and a real canon retcon. NO mock or seeded data.
//
// Usage:
//   node scripts/e2e-smoke.mjs ws://localhost:9900 [seedStory] [retconLine]
//
// Exits non-zero if `session.ready` doesn't arrive, or if no panel.updated
// event arrives within the run budget.

import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const wsModule = require(require.resolve('ws', { paths: ['./apps/voice'] }));
const WebSocket = wsModule.WebSocket ?? wsModule.default ?? wsModule;

const url = process.argv[2] ?? 'ws://localhost:9900';
const seedStory =
  process.argv[3] ??
  'Make a dark fantasy manhwa about a failed prince who becomes a hacker monk in future Seoul. Revenge, but make him lonely.';
const retconLine =
  process.argv[4] ?? 'Wait. Make the villain secretly his sister.';

const RUN_BUDGET_MS = 480_000;
const RETCON_DELAY_MS = 90_000;

const counts = {};
const sample = {};
let sessionReady = false;
let panelSeen = false;
let canonSeen = false;
const start = Date.now();

const ws = new WebSocket(url);

ws.on('open', () => {
  log('event', 'OPEN', `connected → ${url}`);
});

ws.on('message', (raw) => {
  let event;
  try {
    event = JSON.parse(raw.toString());
  } catch (e) {
    log('warn', 'BAD_JSON', String(e));
    return;
  }
  const type = event.type ?? 'unknown';
  counts[type] = (counts[type] ?? 0) + 1;
  if (!sample[type]) sample[type] = compactPayload(event.payload);

  switch (type) {
    case 'session.ready':
      sessionReady = true;
      log('event', type, JSON.stringify(event.payload?.capabilities ?? {}));
      // Send the seed story immediately
      send({ type: 'story.direction', payload: { text: seedStory } });
      log('out', 'story.direction', `"${seedStory.slice(0, 64)}…"`);
      // Schedule the retcon
      setTimeout(() => {
        send({ type: 'story.direction', payload: { text: retconLine } });
        log('out', 'story.direction (retcon)', retconLine);
      }, RETCON_DELAY_MS);
      break;
    case 'agent.activity':
      log(
        'agent',
        `${event.payload?.agent}/${event.payload?.state}`,
        event.payload?.message ?? ''
      );
      break;
    case 'world.updated':
      log('event', type, event.payload?.title ?? '');
      break;
    case 'characters.updated':
      log(
        'event',
        type,
        Array.isArray(event.payload)
          ? `${event.payload.length} characters: ${event.payload
              .map((c) => `${c.name}(${c.role})`)
              .join(', ')}`
          : ''
      );
      break;
    case 'scene.updated':
      log('event', type, event.payload?.title ?? '');
      break;
    case 'panel.updated':
      panelSeen = true;
      log(
        'event',
        type,
        `panel ${event.payload?.order} status=${event.payload?.status} hasImage=${Boolean(event.payload?.imageUrl)}`
      );
      break;
    case 'canon.updated':
      canonSeen = true;
      log(
        'event',
        type,
        `v${event.payload?.version} ${event.payload?.eventType}: ${event.payload?.description}`
      );
      break;
    case 'transcript.delta':
      log(
        'transcript',
        event.payload?.speaker,
        truncate(event.payload?.text ?? '', 160)
      );
      break;
    case 'voice.state':
      log('event', type, `${event.payload?.state}${event.payload?.detail ? ' · ' + event.payload.detail : ''}`);
      break;
    case 'error':
      log('error', event.payload?.code ?? 'unknown', event.payload?.message ?? '');
      break;
    default:
      log('event', type, '');
  }
});

ws.on('close', (code, reason) => {
  log('event', 'CLOSE', `code=${code} reason=${reason}`);
  finalize();
});

ws.on('error', (err) => {
  log('error', 'WS_ERROR', err.message);
});

setTimeout(() => {
  log('event', 'BUDGET', 'run budget elapsed; closing');
  ws.close(1000, 'budget');
}, RUN_BUDGET_MS).unref();

function send(msg) {
  if (ws.readyState !== WebSocket.OPEN) return;
  ws.send(JSON.stringify(msg));
}

function log(kind, label, message) {
  const elapsed = ((Date.now() - start) / 1000).toFixed(1);
  console.log(`[${elapsed.padStart(6)}s] ${kind.padEnd(11)} ${String(label).padEnd(28)} ${message}`);
}

function truncate(s, n) {
  return s.length > n ? s.slice(0, n - 1) + '…' : s;
}

function compactPayload(payload) {
  if (!payload) return null;
  if (typeof payload === 'string') return truncate(payload, 80);
  if (Array.isArray(payload)) return `[${payload.length}]`;
  if (typeof payload === 'object') {
    const keys = Object.keys(payload).slice(0, 6);
    return `{ ${keys.join(', ')}${Object.keys(payload).length > 6 ? ', …' : ''} }`;
  }
  return String(payload);
}

function finalize() {
  console.log('\n=== E2E SUMMARY ===');
  console.log('event counts:', counts);
  console.log('first sample shapes:');
  for (const [k, v] of Object.entries(sample)) console.log(`  ${k}: ${JSON.stringify(v)}`);
  console.log('-------------------');
  console.log('sessionReady:', sessionReady);
  console.log('panelSeen   :', panelSeen);
  console.log('canonSeen   :', canonSeen);
  const ok = sessionReady && panelSeen;
  console.log('ok          :', ok);
  process.exit(ok ? 0 : 1);
}
