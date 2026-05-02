import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

export const dynamic = 'force-dynamic';

const SAMPLE_RATE = 24_000;
const DEFAULT_VOICE = 'onyx';
const DEFAULT_MODEL = 'gpt-4o-mini-tts';
const DEFAULT_INSTRUCTIONS =
  'Speak like a cinematic AI film director: intimate, controlled, emotionally intense, and clear for a live stage demo.';

export async function POST(request: Request) {
  const body = (await request.json().catch(() => ({}))) as {
    text?: string;
    voice?: string;
    instructions?: string;
  };
  const text = body.text?.trim();
  if (!text) {
    return Response.json({ error: 'missing_text' }, { status: 400 });
  }

  const voice = body.voice?.trim() || readEnv('OPENAI_TTS_VOICE') || DEFAULT_VOICE;
  const model = readEnv('OPENAI_TTS_MODEL') || DEFAULT_MODEL;
  const instructions = body.instructions?.trim() || readEnv('OPENAI_TTS_INSTRUCTIONS') || DEFAULT_INSTRUCTIONS;
  const cacheKey = createHash('sha256')
    .update(JSON.stringify({ model, voice, instructions, text, responseFormat: 'pcm', sampleRate: SAMPLE_RATE }))
    .digest('hex');
  const cacheDir = path.resolve(process.cwd(), '..', '..', '.cache', 'storyborn', 'spatialreal-speech');
  const cachePath = path.join(cacheDir, `${cacheKey}.pcm`);

  if (existsSync(cachePath)) {
    const cached = readFileSync(cachePath);
    return pcmResponse(cached, 'cache', cacheKey);
  }

  const apiKey = readEnv('OPENAI_API_KEY');
  if (!apiKey) {
    return Response.json({ error: 'missing_openai_api_key' }, { status: 503 });
  }

  const response = await fetch('https://api.openai.com/v1/audio/speech', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      model,
      voice,
      input: text,
      instructions,
      response_format: 'pcm'
    }),
    cache: 'no-store',
    signal: AbortSignal.timeout(45_000)
  });

  if (!response.ok) {
    const detail = await response.text().catch(() => '');
    return Response.json(
      {
        error: `openai_tts_${response.status}`,
        detail: detail.slice(0, 280)
      },
      { status: 502 }
    );
  }

  const audio = Buffer.from(await response.arrayBuffer());
  mkdirSync(cacheDir, { recursive: true });
  writeFileSync(cachePath, audio);
  writeFileSync(
    path.join(cacheDir, `${cacheKey}.json`),
    JSON.stringify({ model, voice, instructions, text, sampleRate: SAMPLE_RATE, createdAt: new Date().toISOString() }, null, 2)
  );

  return pcmResponse(audio, 'openai', cacheKey);
}

function pcmResponse(audio: Buffer, source: string, cacheKey: string) {
  return new Response(new Uint8Array(audio), {
    status: 200,
    headers: {
      'Content-Type': 'audio/L16; rate=24000; channels=1',
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Audio-Format': 'pcm_s16le',
      'X-Audio-Sample-Rate': String(SAMPLE_RATE),
      'X-Audio-Source': source,
      'X-Audio-Cache-Key': cacheKey
    }
  });
}

function readEnv(name: string) {
  const runtimeValue = process.env[name];
  if (runtimeValue) return runtimeValue;

  for (const envFile of [
    path.join(process.cwd(), '.env.local'),
    path.join(process.cwd(), '.env'),
    path.resolve(process.cwd(), '..', '..', '.env')
  ]) {
    const value = readEnvFileValue(envFile, name);
    if (value) return value;
  }

  return undefined;
}

function readEnvFileValue(filePath: string, name: string) {
  try {
    if (!existsSync(filePath)) return undefined;
    const prefix = `${name}=`;
    const line = readFileSync(filePath, 'utf8')
      .split(/\r?\n/)
      .find((item) => item.trim().startsWith(prefix));
    if (!line) return undefined;
    return line.slice(prefix.length).trim().replace(/^['"]|['"]$/g, '');
  } catch {
    return undefined;
  }
}
