import { NextResponse } from 'next/server';
import { getValidAccessToken, getSession } from '@/lib/session';
import { analyzeListeningData, TrackData, AudioFeatures } from '@/lib/analyzer';
import { query } from '@/lib/db';

export async function GET() {
  const session = await getSession();
  const accessToken = await getValidAccessToken();

  if (!session || !accessToken) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    // 1. Fetch user's top tracks (medium_term = last 6 months)
    const tracksRes = await fetch(
      'https://api.spotify.com/v1/me/top/tracks?limit=50&time_range=medium_term',
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );

    if (!tracksRes.ok) {
      const errText = await tracksRes.text();
      console.error('Spotify Top Tracks error:', errText);
      return NextResponse.json(
        { error: 'Failed to fetch top tracks from Spotify' },
        { status: tracksRes.status }
      );
    }

    const tracksData = await tracksRes.json();
    const tracks: TrackData[] = tracksData.items || [];

    if (tracks.length === 0) {
      return NextResponse.json(
        { error: 'No listening history found. You might need to listen to more music on Spotify!' },
        { status: 400 }
      );
    }

    // 2. Fetch Audio Features in batch
    const trackIds = tracks.map((t) => t.id);
    const featuresRes = await fetch(
      `https://api.spotify.com/v1/audio-features?ids=${trackIds.join(',')}`,
      {
        headers: { Authorization: `Bearer ${accessToken}` },
      }
    );

    let features: AudioFeatures[] = [];
    if (featuresRes.ok) {
      const featuresData = await featuresRes.json();
      features = featuresData.audio_features || [];
    } else {
      const errText = await featuresRes.text();
      console.error('Spotify Audio Features error:', errText);
    }

    // 3. Extract unique artist IDs & Fetch Genres in chunks of 50
    const artistIdsSet = new Set<string>();
    tracks.forEach((track) => {
      track.artists.forEach((artist) => {
        artistIdsSet.add(artist.id);
      });
    });

    const artistIds = Array.from(artistIdsSet);
    const artistGenreMap: Record<string, string[]> = {};

    const artistChunks: string[][] = [];
    for (let i = 0; i < artistIds.length; i += 50) {
      artistChunks.push(artistIds.slice(i, i + 50));
    }

    const artistPromises = artistChunks.map(async (chunk) => {
      try {
        const res = await fetch(
          `https://api.spotify.com/v1/artists?ids=${chunk.join(',')}`,
          {
            headers: { Authorization: `Bearer ${accessToken}` },
          }
        );
        if (res.ok) {
          const data = await res.json();
          const artists = data.artists || [];
          artists.forEach((art: any) => {
            if (art) {
              artistGenreMap[art.id] = art.genres || [];
            }
          });
        } else {
          console.error('Spotify batch artists error:', await res.text());
        }
      } catch (err) {
        console.error('Failed to fetch artist chunk:', err);
      }
    });

    await Promise.all(artistPromises);

    // 4. Run Analysis Algorithm
    const analysis = analyzeListeningData(tracks, features, artistGenreMap);

    // Save personality details to database if session user ID exists
    let personalityId: string | undefined = undefined;
    if (process.env.DATABASE_URL && session.supabaseUserId) {
      try {
        const dbRes = await query(
          `INSERT INTO personalities (
            user_id, archetype, emoji, description, alter_ego, 
            alter_ego_emoji, contradiction, hidden_strength, 
            mood_metrics, genre_dna
          ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
          RETURNING id`,
          [
            session.supabaseUserId,
            analysis.archetype,
            analysis.emoji,
            analysis.description,
            analysis.alterEgo,
            analysis.alterEgoEmoji,
            analysis.contradiction,
            analysis.hiddenStrength,
            JSON.stringify(analysis.moodMetrics),
            JSON.stringify(analysis.genreDna)
          ]
        );
        if (dbRes.rows && dbRes.rows[0]) {
          personalityId = dbRes.rows[0].id;
        }
      } catch (dbEx) {
        console.error('Analyze: Database exception during personality insert:', dbEx);
      }
    }

    // Return the response containing the user profile and analysis
    return NextResponse.json({
      user: session.user,
      analysis,
      personalityId,
      topTracks: tracks.slice(0, 5).map(t => ({
        id: t.id,
        name: t.name,
        artists: t.artists.map(a => a.name).join(', '),
        albumName: t.album.name,
        image: t.album.images?.[0]?.url || '',
      }))
    });
  } catch (err) {
    console.error('Error in analyze API:', err);
    return NextResponse.json(
      { error: 'Internal server error during analysis' },
      { status: 500 }
    );
  }
}
