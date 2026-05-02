import type {
  CanonEvent,
  StoryCharacter,
  StoryPanel,
  StoryScene,
  StoryWorld,
  VideoJob
} from '@storyborn/shared';

export const dynamic = 'force-dynamic';

type RunSummary = {
  sessionId: string;
  updatedAt?: string;
  worldTitle?: string;
  characterCount?: number;
  panelCount?: number;
  videoCount?: number;
};

type RunPayloadRow = {
  payload_json?: string;
};

type RawRun = {
  session?: { id?: string; updated_at?: string; created_at?: string };
  world?: RunPayloadRow | null;
  characters?: RunPayloadRow[];
  scene?: RunPayloadRow | null;
  panels?: RunPayloadRow[];
  canon?: RunPayloadRow[];
  videos?: RunPayloadRow[];
};

export async function GET() {
  const baseURL = getVoiceHttpURL();

  try {
    const runsResponse = await fetch(`${baseURL}/runs`, { cache: 'no-store' });
    if (!runsResponse.ok) {
      return Response.json(
        { source: 'voice-db', available: false, error: `runs_${runsResponse.status}` },
        { status: 200 }
      );
    }

    const runsPayload = (await runsResponse.json()) as { runs?: RunSummary[] };
    const runs = runsPayload.runs ?? [];
    const selected =
      runs.find((run) => run.worldTitle && (run.characterCount ?? 0) > 0 && (run.panelCount ?? 0) > 0) ??
      runs[0];

    if (!selected?.sessionId) {
      return Response.json({ source: 'voice-db', available: false, error: 'no_runs' }, { status: 200 });
    }

    const runResponse = await fetch(`${baseURL}/runs/${encodeURIComponent(selected.sessionId)}`, {
      cache: 'no-store'
    });
    if (!runResponse.ok) {
      return Response.json(
        { source: 'voice-db', available: false, error: `run_${runResponse.status}` },
        { status: 200 }
      );
    }

    const run = (await runResponse.json()) as RawRun;
    return Response.json({
      source: 'voice-db',
      available: true,
      sessionId: selected.sessionId,
      updatedAt: selected.updatedAt ?? run.session?.updated_at ?? run.session?.created_at,
      world: parsePayload<StoryWorld>(run.world),
      characters: parsePayloadRows<StoryCharacter>(run.characters),
      scene: parsePayload<StoryScene>(run.scene),
      panels: parsePayloadRows<StoryPanel>(run.panels),
      canon: parsePayloadRows<CanonEvent>(run.canon),
      videos: parsePayloadRows<VideoJob>(run.videos)
    });
  } catch (error) {
    return Response.json(
      {
        source: 'voice-db',
        available: false,
        error: error instanceof Error ? error.message : 'demo_cache_fetch_failed'
      },
      { status: 200 }
    );
  }
}

function getVoiceHttpURL() {
  const explicit = process.env.STORYBORN_VOICE_HTTP_URL ?? process.env.NEXT_PUBLIC_VOICE_HTTP_URL;
  if (explicit) return explicit.replace(/\/$/, '');

  const ws = process.env.NEXT_PUBLIC_VOICE_WS_URL;
  if (ws?.startsWith('wss://')) return ws.replace(/^wss:\/\//, 'https://').replace(/\/$/, '');
  if (ws?.startsWith('ws://')) return ws.replace(/^ws:\/\//, 'http://').replace(/\/$/, '');

  return 'http://127.0.0.1:9900';
}

function parsePayload<T>(row: RunPayloadRow | null | undefined): T | null {
  if (!row?.payload_json) return null;
  try {
    return JSON.parse(row.payload_json) as T;
  } catch {
    return null;
  }
}

function parsePayloadRows<T>(rows: RunPayloadRow[] | undefined): T[] {
  return (rows ?? [])
    .map((row) => parsePayload<T>(row))
    .filter((row): row is T => row !== null);
}
