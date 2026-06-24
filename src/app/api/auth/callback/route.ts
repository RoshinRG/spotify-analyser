import { NextRequest, NextResponse } from 'next/server';
import { updateSession, SessionData } from '@/lib/session';
import { query } from '@/lib/db';

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const code = searchParams.get('code');
  const state = searchParams.get('state');
  const error = searchParams.get('error');

  const savedState = request.cookies.get('oauth_state')?.value;

  if (error) {
    console.error('Spotify OAuth error:', error);
    return NextResponse.redirect(new URL('/?error=access_denied', request.url));
  }

  if (!code || !state || state !== savedState) {
    console.error('State verification failed or code missing. State:', state, 'Saved:', savedState);
    return NextResponse.redirect(new URL('/?error=invalid_state', request.url));
  }

  const clientId = process.env.SPOTIFY_CLIENT_ID;
  const clientSecret = process.env.SPOTIFY_CLIENT_SECRET;
  const redirectUri = process.env.SPOTIFY_REDIRECT_URI;

  if (!clientId || !clientSecret || !redirectUri) {
    return NextResponse.json(
      { error: 'Spotify environment variables are not fully configured' },
      { status: 500 }
    );
  }

  try {
    // Exchange Auth Code for Access & Refresh Tokens
    const tokenResponse = await fetch('https://accounts.spotify.com/api/token', {
      method: 'POST',
      headers: {
        Authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString('base64')}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        redirect_uri: redirectUri,
      }),
    });

    if (!tokenResponse.ok) {
      const errorMsg = await tokenResponse.text();
      console.error('Failed to exchange token:', errorMsg);
      return NextResponse.redirect(new URL('/?error=token_exchange_failed', request.url));
    }

    const tokenData = await tokenResponse.json();
    const accessToken = tokenData.access_token;
    const refreshToken = tokenData.refresh_token;
    const expiresAt = Date.now() + tokenData.expires_in * 1000;

    // Fetch user profile from Spotify
    const userResponse = await fetch('https://api.spotify.com/v1/me', {
      headers: {
        Authorization: `Bearer ${accessToken}`,
      },
    });

    if (!userResponse.ok) {
      console.error('Failed to fetch Spotify user profile');
      return NextResponse.redirect(new URL('/?error=profile_fetch_failed', request.url));
    }

    const userData = await userResponse.json();

    // Upsert user details into database users table
    let supabaseUserId: string | undefined = undefined;
    if (process.env.DATABASE_URL) {
      try {
        const dbRes = await query(
          `INSERT INTO users (spotify_id, name, profile_pic_url, last_analysis)
           VALUES ($1, $2, $3, $4)
           ON CONFLICT (spotify_id) DO UPDATE
           SET name = EXCLUDED.name, profile_pic_url = EXCLUDED.profile_pic_url, last_analysis = EXCLUDED.last_analysis
           RETURNING id`,
          [
            userData.id,
            userData.display_name || userData.id,
            userData.images?.[0]?.url || '',
            new Date().toISOString()
          ]
        );
        if (dbRes.rows && dbRes.rows[0]) {
          supabaseUserId = dbRes.rows[0].id;
        }
      } catch (dbEx) {
        console.error('Callback: Database exception during user upsert:', dbEx);
      }
    }
    
    // Structure session data
    const sessionData: SessionData = {
      accessToken,
      refreshToken,
      expiresAt,
      supabaseUserId,
      user: {
        id: userData.id,
        name: userData.display_name || userData.id,
        email: userData.email || '',
        image: userData.images?.[0]?.url || '',
      },
    };

    // Create session and set cookie
    const response = NextResponse.redirect(new URL('/dashboard', request.url));
    
    // Write session cookie
    await updateSession(sessionData);
    
    // Delete the state cookie
    response.cookies.delete('oauth_state');

    return response;
  } catch (err) {
    console.error('Error in OAuth callback:', err);
    return NextResponse.redirect(new URL('/?error=server_error', request.url));
  }
}
