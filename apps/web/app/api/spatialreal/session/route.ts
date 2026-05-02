import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';

export const dynamic = 'force-dynamic';

type PublicAvatar = {
  id: string;
  name: string;
  role: string;
};

const PUBLIC_AVATARS: Record<string, PublicAvatar> = {
  rohan: {
    id: '93dd60f8-d9e2-47cf-973e-d75e10cfc951',
    name: 'Rohan',
    role: 'SpatialReal public avatar'
  },
  drkellan: {
    id: '17a9aed2-4b35-4eb8-8bf2-675a278bd80d',
    name: 'Dr. Kellan',
    role: 'SpatialReal public avatar'
  },
  priya: {
    id: '2a5170ff-8d1f-4d10-ac50-0ab4893df328',
    name: 'Priya',
    role: 'SpatialReal public avatar'
  },
  josh: {
    id: 'ab7117a9-f954-44df-8c25-06d28e4f6ec7',
    name: 'Josh',
    role: 'SpatialReal public avatar'
  }
};

const DEFAULT_AVATAR = PUBLIC_AVATARS.rohan;

export async function GET(request: Request) {
  const url = new URL(request.url);
  const requestedAvatar = url.searchParams.get('avatar')?.toLowerCase();
  const selectedAvatar = requestedAvatar ? PUBLIC_AVATARS[requestedAvatar] : undefined;
  const avatarId =
    readEnv('SPATIALREAL_AVATAR_ID') ??
    readEnv('NEXT_PUBLIC_SPATIALREAL_AVATAR_ID') ??
    selectedAvatar?.id ??
    DEFAULT_AVATAR.id;
  const avatarName = selectedAvatar?.name ?? (avatarId === DEFAULT_AVATAR.id ? DEFAULT_AVATAR.name : 'Custom avatar');
  const appId = readEnv('SPATIALREAL_APP_ID') ?? readEnv('NEXT_PUBLIC_SPATIALREAL_APP_ID');
  const sessionToken = readEnv('SPATIALREAL_SESSION_TOKEN');
  const apiKey = readEnv('SPATIALREAL_API_KEY');
  const region = readEnv('SPATIALREAL_REGION') ?? 'us-west';
  const consoleEndpoint =
    readEnv('SPATIALREAL_CONSOLE_ENDPOINT_URL') ?? `https://console.${region}.spatialwalk.cloud/v1/console`;

  if (!appId) {
    return Response.json(
      {
        configured: false,
        error: 'missing_app_id',
        avatarId,
        avatarName,
        publicAvatars: PUBLIC_AVATARS
      },
      { status: 200 }
    );
  }

  if (sessionToken) {
    return Response.json({
      configured: true,
      source: 'server_session_token',
      appId,
      avatarId,
      avatarName,
      sessionToken,
      environment: readEnv('SPATIALREAL_ENVIRONMENT') ?? 'intl',
      publicAvatars: PUBLIC_AVATARS
    });
  }

  if (!apiKey) {
    return Response.json(
      {
        configured: false,
        error: 'missing_api_key_or_session_token',
        appId,
        avatarId,
        avatarName,
        publicAvatars: PUBLIC_AVATARS
      },
      { status: 200 }
    );
  }

  try {
    const expiresAtSeconds = Math.floor(Date.now() / 1000) + 55 * 60;
    const response = await fetch(`${consoleEndpoint.replace(/\/$/, '')}/session-tokens`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-Api-Key': apiKey
      },
      body: JSON.stringify({ expireAt: expiresAtSeconds }),
      cache: 'no-store',
      signal: AbortSignal.timeout(15_000)
    });

    if (!response.ok) {
      return Response.json(
        {
          configured: false,
          error: `token_${response.status}`,
          appId,
          avatarId,
          avatarName,
          publicAvatars: PUBLIC_AVATARS
        },
        { status: 200 }
      );
    }

    const payload = (await response.json()) as { sessionToken?: string; token?: string };
    const freshToken = payload.sessionToken ?? payload.token;
    if (!freshToken) {
      return Response.json(
        {
          configured: false,
          error: 'empty_session_token',
          appId,
          avatarId,
          avatarName,
          publicAvatars: PUBLIC_AVATARS
        },
        { status: 200 }
      );
    }

    return Response.json({
      configured: true,
      source: 'spatialreal_console',
      appId,
      avatarId,
      avatarName,
      sessionToken: freshToken,
      environment: readEnv('SPATIALREAL_ENVIRONMENT') ?? 'intl',
      expiresAt: expiresAtSeconds,
      publicAvatars: PUBLIC_AVATARS
    });
  } catch (error) {
    return Response.json(
      {
        configured: false,
        error: error instanceof Error ? error.message : 'spatialreal_session_failed',
        appId,
        avatarId,
        avatarName,
        publicAvatars: PUBLIC_AVATARS
      },
      { status: 200 }
    );
  }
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
    const lines = readFileSync(filePath, 'utf8').split(/\r?\n/);
    const prefix = `${name}=`;
    const line = lines.find((item) => item.trim().startsWith(prefix));
    if (!line) return undefined;
    return line.slice(prefix.length).trim().replace(/^['"]|['"]$/g, '');
  } catch {
    return undefined;
  }
}
