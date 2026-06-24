import { Metadata } from 'next';
import Image from 'next/image';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { query } from '@/lib/db';
import { Compass, Sparkles, Smile, Disc, Music } from 'lucide-react';

interface SharePageProps {
  params: Promise<{ id: string }>;
}

const GENRE_COLORS: Record<string, string> = {
  "Rock/Metal": "#ff006e",
  "Pop/Mainstream": "#ffbe0b",
  "Hip-Hop/Rap": "#00d9ff",
  "Electronic/Dance": "#ffd60a",
  "Folk/Indie": "#ff8fab",
  "Jazz/Soul": "#06a77d",
  "Latin/Reggae": "#ffb703",
  "Classical/Ambient": "#8ecae6"
};

// Fetch personality and user from database
async function getSharedData(id: string) {
  if (!process.env.DATABASE_URL) return null;
  try {
    const dbRes = await query(
      `SELECT p.*, 
              u.name as user_name, 
              u.profile_pic_url as user_avatar
       FROM personalities p
       JOIN users u ON p.user_id = u.id
       WHERE p.id = $1`,
      [id]
    );
    if (!dbRes.rows || dbRes.rows.length === 0) return null;
    
    const row = dbRes.rows[0];
    return {
      id: row.id,
      user_id: row.user_id,
      archetype: row.archetype,
      emoji: row.emoji,
      description: row.description,
      alter_ego: row.alter_ego,
      alter_ego_emoji: row.alter_ego_emoji,
      contradiction: row.contradiction,
      hidden_strength: row.hidden_strength,
      mood_metrics: row.mood_metrics,
      genre_dna: row.genre_dna,
      created_at: row.created_at,
      users: {
        name: row.user_name,
        profile_pic_url: row.user_avatar
      }
    };
  } catch (e) {
    console.error('Error fetching shared data from database:', e);
    return null;
  }
}

// Generate Dynamic SEO & OpenGraph tags for Twitter/Discord preview
export async function generateMetadata(props: SharePageProps): Promise<Metadata> {
  const params = await props.params;
  const data = await getSharedData(params.id);
  if (!data) return { title: 'MusicDNA' };

  const user = data.users;
  const topGenresStr = data.genre_dna.map((g: any) => g.family).join(',');

  const cardParams = new URLSearchParams({
    name: user.name,
    archetype: data.archetype,
    emoji: data.emoji,
    alterEgo: data.alter_ego,
    alterEgoEmoji: data.alter_ego_emoji,
    contradiction: data.contradiction,
    valence: data.mood_metrics.valence.toString(),
    energy: data.mood_metrics.energy.toString(),
    danceability: data.mood_metrics.danceability.toString(),
    genres: topGenresStr,
    avatar: user.profile_pic_url || '',
  });

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
  const cardUrl = `${appUrl}/api/card?${cardParams.toString()}`;

  return {
    title: `${user.name}'s MusicDNA is ${data.emoji} ${data.archetype}!`,
    description: `Uncovered their Music Alter Ego: "${data.alter_ego}". Connect your Spotify to decode your MusicDNA!`,
    openGraph: {
      title: `${user.name}'s MusicDNA: ${data.archetype}`,
      description: `Alter Ego: "${data.alter_ego}". Click to find yours!`,
      images: [{ url: cardUrl, width: 1080, height: 1080 }],
    },
    twitter: {
      card: 'summary_large_image',
      title: `${user.name}'s MusicDNA: ${data.archetype}`,
      description: `Alter Ego: "${data.alter_ego}". Click to find yours!`,
      images: [cardUrl],
    },
  };
}

export default async function SharePage(props: SharePageProps) {
  const params = await props.params;
  const data = await getSharedData(params.id);

  if (!data) {
    notFound();
  }

  const user = data.users;
  const mood = data.mood_metrics;
  const genres = data.genre_dna;

  return (
    <div className="relative min-h-screen flex flex-col justify-between bg-[#070714] text-white overflow-hidden pb-16">
      {/* Background Glowing Blobs */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] rounded-full bg-spotify/15 blur-[100px] pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-[400px] h-[400px] rounded-full bg-accent-pink/10 blur-[120px] pointer-events-none" />

      {/* Header */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between border-b border-white/5">
        <Link href="/" className="flex items-center gap-2 text-2xl font-bold tracking-tight hover:opacity-90">
          <span className="text-spotify glow-green">MusicDNA</span>
          <span>🧬</span>
        </Link>
        <Link href="/" className="px-4 py-2 rounded-full border border-spotify/20 bg-spotify/5 text-spotify text-xs font-semibold hover:bg-spotify/10 transition-colors uppercase">
          Create Yours
        </Link>
      </header>

      {/* Main Panel Content */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center max-w-3xl mx-auto px-6 py-12">
        
        {/* User Card Creator Header */}
        <div className="flex items-center gap-3 mb-8">
          {user.profile_pic_url ? (
            <Image 
              src={user.profile_pic_url} 
              alt={user.name} 
              width={40} 
              height={40} 
              className="rounded-full border border-white/10"
            />
          ) : (
            <div className="w-10 h-10 rounded-full bg-spotify/20 border border-spotify/30 flex items-center justify-center font-bold text-spotify">
              {user.name.charAt(0).toUpperCase()}
            </div>
          )}
          <span className="text-zinc-400 font-medium">{user.name}&apos;s MusicDNA Profile</span>
        </div>

        {/* Outer Layout wrapper */}
        <div className="w-full grid grid-cols-1 gap-8">
          
          {/* Main Card (Archetype) */}
          <div className="glass-panel rounded-3xl p-8 border border-white/8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 bg-spotify/15 rounded-full blur-3xl pointer-events-none" />
            
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-spotify/20 bg-spotify/5 text-spotify text-xs font-semibold uppercase tracking-wider mb-6">
              <Compass size={12} />
              <span>Music Archetype</span>
            </div>

            <div className="flex items-baseline gap-4 mb-4">
              <span className="text-5xl sm:text-6xl">{data.emoji}</span>
              <h1 className="text-3xl sm:text-5xl font-extrabold text-spotify glow-green tracking-tight">
                {data.archetype}
              </h1>
            </div>

            <p className="text-zinc-300 leading-relaxed text-sm sm:text-base mb-4">
              {data.description}
            </p>
          </div>

          {/* Stats Split Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Mood Spectrum progress meters */}
            <div className="glass-panel rounded-3xl p-6 border border-white/8">
              <div className="flex items-center gap-2 mb-6">
                <Smile size={18} className="text-accent-pink" />
                <h3 className="font-bold text-base">Mood Spectrum</h3>
              </div>

              <div className="space-y-4">
                {/* Valence */}
                <div className="flex flex-col">
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-zinc-400">Valence (Happiness)</span>
                    <span className="font-bold text-accent-pink">{mood.valence}%</span>
                  </div>
                  <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-accent-pink rounded-full" style={{ width: `${mood.valence}%` }} />
                  </div>
                </div>
                {/* Energy */}
                <div className="flex flex-col">
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-zinc-400">Energy</span>
                    <span className="font-bold text-accent-yellow">{mood.energy}%</span>
                  </div>
                  <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-accent-yellow rounded-full" style={{ width: `${mood.energy}%` }} />
                  </div>
                </div>
                {/* Danceability */}
                <div className="flex flex-col">
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-zinc-400">Danceability</span>
                    <span className="font-bold text-accent-cyan">{mood.danceability}%</span>
                  </div>
                  <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                    <div className="h-full bg-accent-cyan rounded-full" style={{ width: `${mood.danceability}%` }} />
                  </div>
                </div>
              </div>
            </div>

            {/* Genre DNA tags */}
            <div className="glass-panel rounded-3xl p-6 border border-white/8">
              <div className="flex items-center gap-2 mb-6">
                <Disc size={18} className="text-accent-cyan" />
                <h3 className="font-bold text-base">Genre DNA</h3>
              </div>

              <div className="space-y-3">
                {genres.map((g: any, idx: number) => (
                  <div key={idx} className="flex items-center justify-between text-xs p-2.5 rounded-xl bg-white/2 border border-white/4">
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-2 h-2 rounded-full" 
                        style={{ backgroundColor: GENRE_COLORS[g.family] || '#6b7280' }}
                      />
                      <span className="text-zinc-300 font-medium">{g.family}</span>
                    </div>
                    <span className="text-zinc-500 font-semibold">{g.percentage}%</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Alter Ego Section */}
          <div className="glass-panel rounded-3xl p-8 border border-white/8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 bg-accent-pink/10 rounded-full blur-3xl pointer-events-none" />
            
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-accent-pink/20 bg-accent-pink/5 text-accent-pink text-xs font-semibold uppercase tracking-wider mb-6">
              <Sparkles size={12} />
              <span>Music Alter Ego</span>
            </div>

            <div className="flex items-baseline gap-3 mb-4">
              <span className="text-3xl">{data.alter_ego_emoji}</span>
              <h2 className="text-2xl font-bold tracking-tight">
                {data.alter_ego}
              </h2>
            </div>

            <p className="text-zinc-300 text-sm leading-relaxed">
              <strong>The Contradiction:</strong> {data.contradiction}
            </p>
            <p className="text-zinc-300 text-sm leading-relaxed mt-2">
              <strong>Hidden Strength:</strong> {data.hidden_strength}
            </p>
          </div>

          {/* Call to Action Viral box */}
          <div className="mt-6 flex flex-col items-center p-8 rounded-3xl border border-spotify/20 bg-spotify/5 text-center">
            <h3 className="text-xl font-bold mb-2">What is your MusicDNA?</h3>
            <p className="text-sm text-zinc-400 max-w-md mb-6 leading-relaxed">
              Connect your Spotify and decode your own listener archetype, emotional mood spectrum, and secret alter ego in under 10 seconds.
            </p>
            <Link
              href="/api/auth"
              className="group relative inline-flex items-center gap-2 px-6 py-3 bg-spotify text-[#070714] font-bold rounded-full shadow-lg hover:scale-105 active:scale-[0.98] transition-all"
            >
              <Music size={16} />
              <span>Analyze Your Spotify</span>
            </Link>
          </div>

        </div>

      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full max-w-7xl mx-auto px-6 text-center text-xs text-zinc-600 border-t border-white/3 pt-8">
        <p className="mb-2">MusicDNA is an independent analysis tool. Not affiliated with, sponsored by, or endorsed by Spotify.</p>
        <p>© 2026 MusicDNA. All rights reserved.</p>
      </footer>
    </div>
  );
}
