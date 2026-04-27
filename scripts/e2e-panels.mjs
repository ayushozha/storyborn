// scripts/e2e-panels.mjs
// Single-direction smoke: send one story.direction, wait up to 8 minutes
// for at least one panel.updated event with status=ready. No retcon.
// Used to verify B-03 fix end-to-end.

import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const wsModule = require(require.resolve('ws', { paths: ['./apps/voice'] }));
const WebSocket = wsModule.WebSocket ?? wsModule.default ?? wsModule;

const url = process.argv[2] ?? 'ws://localhost:9900';
const seed =
  process.argv[3] ??
  'Make a dark fantasy manhwa about a failed prince who becomes a hacker monk in future Seoul. Revenge, but make him lonely.';

const RUN_BUDGET_MS = 480_000;

const counts = {};
let sessionReady = false;
let worldSeen = false;
let charactersSeen = false;
let sceneSeen = false;
let panelReadyCount = 0;
const start = Date.now();

const ws = new WebSocket(url);

ws.on('open', () => log('OPEN', `connected → ${url}`));

ws.on('message', (raw) => {
  let event;
  try {
    event = JSON.parse(raw.toString());
  } catch {
    return;
  }
  const type = event.type ?? 'unknown';
  counts[type] = (counts[type] ?? 0) + 1;

  switch (type) {
    case 'session.ready':
      sessionReady = true;
      log(type, JSON.stringify(event.payload?.capabilities ?? {}));
      send({ type: 'story.direction', payload: { text: seed } });
      log('out', `"${seed.slice(0, 64)}…"`);
      break;
    case 'world.updated':
      worldSeen = true;
      log(type, event.payload?.title ?? '');
      break;
    case 'characters.updated':
      charactersSeen = true;
      log(
        type,
        Array.isArray(event.payload)
          ? event.payload.map((c) => `${c.name}(${c.role})`).join(', ')
          : ''
      );
      break;
    case 'scene.updated':
      sceneSeen = true;
      log(type, event.payload?.title ?? '');
      break;
    case 'panel.updated':
      log(type, `panel ${event.payload?.order} status=${event.payload?.status}`);
      if (event.payload?.status === 'ready') {
        panelReadyCount++;
        if (panelReadyCount >= 4) {
          log('SUCCESS', 'all 4 panels ready');
          ws.close(1000, 'panels-ready');
        }
      }
      break;
    case 'agent.activity':
      log(`Agent/${event.payload?.agent}/${event.payload?.state}`, event.payload?.message ?? '');
      break;
    case 'error':
      log('ERROR', `${event.payload?.code}: ${event.payload?.message}`);
      break;
  }
});

ws.on('close', (code) => {
  log('CLOSE', `code=${code}`);
  finalize();
});

ws.on('error', (err) => log('WS_ERROR', err.message));

setTimeout(() => {
  log('BUDGET', 'time budget elapsed; closing');
  ws.close(1000, 'budget');
}, RUN_BUDGET_MS).unref();

function send(msg) {
  if (ws.readyState !== WebSocket.OPEN) return;
  ws.send(JSON.stringify(msg));
}
function log(label, msg = '') {
  const t = ((Date.now() - start) / 1000).toFixed(1).padStart(6);
  console.log(`[${t}s] ${String(label).padEnd(34)} ${msg}`);
}
function finalize() {
  console.log('\n=== PANEL E2E SUMMARY ===');
  console.log('counts        :', counts);
  console.log('sessionReady  :', sessionReady);
  console.log('worldSeen     :', worldSeen);
  console.log('charactersSeen:', charactersSeen);
  console.log('sceneSeen     :', sceneSeen);
  console.log('panelsReady   :', panelReadyCount);
  console.log('==========================');
  process.exit(panelReadyCount >= 1 ? 0 : 1);
}
