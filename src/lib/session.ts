import { SignJWT, jwtVerify } from 'jose';
import { cookies } from 'next/headers';

const SECRET_KEY = new TextEncoder().encode(
  process.env.SESSION_SECRET || 'fallback-secret-at-least-32-chars-long'
);

export interface SessionData {
  accessToken: string;
  refreshToken: string;
  expiresAt: number;
  supabaseUserId?: string;
  user: {
    id: string;
    name: string;
    email: string;
    image: string;
  };
}

export async function encrypt(payload: any) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(SECRET_KEY);
}

export async function decrypt(input: string): Promise<any> {
  try {
    const { payload } = await jwtVerify(input, SECRET_KEY, {
      algorithms: ['HS256'],
    });
    return payload;
  } catch (error) {
    return null;
  }
}

export async function getSession(): Promise<SessionData | null> {
  const cookieStore = await cookies();
  const sessionToken = cookieStore.get('session')?.value;
  if (!sessionToken) return null;
  return await decrypt(sessionToken) as SessionData | null;
}

export async function updateSession(sessionData: SessionData) {
  const cookieStore = await cookies();
  const sessionToken = await encrypt(sessionData);
  cookieStore.set('session', sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60, // 7 days
    path: '/',
  });
}

export async function deleteSession() {
  const cookieStore = await cookies();
  cookieStore.delete('session');
}

async function refreshSpotifyToken(refreshToken: string) {
  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    throw new Error('Spotify credentials are missing from environment variables');
  }

  const basicAuth = Buffer.from(`${clientId}:${clientSecret}`).toString('base64');

  const response = await fetch('https://accounts.spotify.com/api/token', {
    method: 'POST',
    headers: {
      Authorization: `Basic ${basicAuth}`,
      'Content-Type': 'application/x-www-form-urlencoded',
    },
    body: new URLSearchParams({
      grant_type: 'refresh_token',
      refresh_token: refreshToken,
    }),
  });

  if (!response.ok) {
    const errorBody = await response.text();
    console.error('Spotify token refresh API error:', errorBody);
    throw new Error('Failed to refresh Spotify token');
  }

  const data = await response.json();
  return {
    accessToken: data.access_token,
    expiresAt: Date.now() + data.expires_in * 1000,
    refreshToken: data.refresh_token || refreshToken, // Fallback if no new refresh token returned
  };
}

export async function getValidAccessToken(): Promise<string | null> {
  const session = await getSession();
  if (!session) return null;

  const expiresAt = session.expiresAt;
  // If the token is still valid for at least 60 seconds, use it
  if (Date.now() < expiresAt - 60000) {
    return session.accessToken;
  }

  // Otherwise, refresh it
  try {
    const refreshed = await refreshSpotifyToken(session.refreshToken);
    session.accessToken = refreshed.accessToken;
    session.expiresAt = refreshed.expiresAt;
    session.refreshToken = refreshed.refreshToken;
    await updateSession(session);
    return refreshed.accessToken;
  } catch (error) {
    console.error('Session: Failed to refresh token, logging out user', error);
    await deleteSession();
    return null;
  }
}
