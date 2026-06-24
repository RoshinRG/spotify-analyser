import Link from 'next/link';
import { Music, Disc, Sparkles, Smile, Compass, AlertCircle } from 'lucide-react';

type SearchParams = Promise<{ [key: string]: string | string[] | undefined }>;

export default async function Home(props: { searchParams: SearchParams }) {
  const searchParams = await props.searchParams;
  const error = searchParams.error as string | undefined;

  let errorMessage = '';
  if (error) {
    if (error === 'access_denied') errorMessage = 'Spotify login cancelled or permission denied.';
    else if (error === 'invalid_state') errorMessage = 'Security verification failed. Please try again.';
    else if (error === 'token_exchange_failed') errorMessage = 'Failed to connect to Spotify. Try again.';
    else errorMessage = 'An unexpected error occurred during authentication.';
  }

  return (
    <div className="relative min-h-screen flex flex-col justify-between bg-[#070714] text-white overflow-hidden">
      {/* Background Glowing Blobs */}
      <div className="absolute top-1/4 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[350px] h-[350px] rounded-full bg-spotify/20 blur-[100px] animate-pulse-glow" />
      <div className="absolute bottom-1/4 right-1/4 translate-x-1/2 translate-y-1/2 w-[400px] h-[400px] rounded-full bg-accent-pink/15 blur-[120px] animate-pulse-glow" style={{ animationDelay: '-5s' }} />

      {/* Header */}
      <header className="relative z-10 w-full max-w-7xl mx-auto px-6 py-6 flex items-center justify-between border-b border-white/5">
        <div className="flex items-center gap-2 text-2xl font-bold tracking-tight">
          <span className="text-spotify glow-green">MusicDNA</span>
          <span>🧬</span>
        </div>
        <div className="text-sm text-zinc-500">
          v1.0 (MVP)
        </div>
      </header>

      {/* Hero Content */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center max-w-4xl mx-auto px-6 py-12 text-center">
        {error && (
          <div className="mb-8 flex items-center gap-2 px-4 py-3 rounded-xl border border-red-500/20 bg-red-500/10 text-red-400 text-sm animate-bounce">
            <AlertCircle size={16} />
            <span>{errorMessage}</span>
          </div>
        )}

        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-spotify/20 bg-spotify/5 text-spotify text-xs font-semibold uppercase tracking-wider mb-6">
          <Sparkles size={12} />
          <span>Discover your musical archetype</span>
        </div>

        <h1 className="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 bg-clip-text text-transparent bg-linear-to-r from-white via-zinc-200 to-zinc-400">
          Turn your listening into <br />
          <span className="text-spotify glow-green">a personality card</span>
        </h1>

        <p className="text-lg md:text-xl text-zinc-400 max-w-2xl mx-auto mb-10 leading-relaxed">
          Connect your Spotify to analyze your top tracks, mood spectrum, and genre diversity. Get a glassmorphic shareable profile revealing who you really are as a listener.
        </p>

        <div className="flex flex-col items-center gap-4">
          <Link
            href="/api/auth"
            className="group relative inline-flex items-center gap-3 px-8 py-4 bg-spotify text-[#070714] font-bold text-lg rounded-full shadow-[0_0_30px_rgba(29,185,84,0.3)] hover:shadow-[0_0_40px_rgba(29,185,84,0.5)] transition-all duration-300 hover:scale-105"
          >
            <Music size={20} className="transition-transform group-hover:rotate-12" />
            <span>Connect with Spotify</span>
            <div className="absolute inset-0 rounded-full border-2 border-white/20 scale-100 group-hover:scale-105 transition-transform duration-300 opacity-0 group-hover:opacity-100" />
          </Link>
          <span className="text-xs text-zinc-500">Requires a Spotify account with active listening history</span>
        </div>

        {/* Feature Cards Showcase */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-20 w-full">
          <div className="glass-panel rounded-2xl p-5 text-left hover:border-white/15 transition-colors">
            <div className="p-3 w-fit rounded-xl bg-spotify/10 text-spotify mb-4">
              <Compass size={20} />
            </div>
            <h3 className="font-bold text-base mb-1">8 Archetypes</h3>
            <p className="text-xs text-zinc-400">From &quot;The Explorer&quot; to &quot;The Genre Purist&quot;</p>
          </div>

          <div className="glass-panel rounded-2xl p-5 text-left hover:border-white/15 transition-colors">
            <div className="p-3 w-fit rounded-xl bg-accent-pink/10 text-accent-pink mb-4">
              <Smile size={20} />
            </div>
            <h3 className="font-bold text-base mb-1">Mood Spectrum</h3>
            <p className="text-xs text-zinc-400">Visual emotional ranges like Valence and Energy</p>
          </div>

          <div className="glass-panel rounded-2xl p-5 text-left hover:border-white/15 transition-colors">
            <div className="p-3 w-fit rounded-xl bg-accent-cyan/10 text-accent-cyan mb-4">
              <Disc size={20} />
            </div>
            <h3 className="font-bold text-base mb-1">Genre DNA</h3>
            <p className="text-xs text-zinc-400">Biological makeup of your favorite styles</p>
          </div>

          <div className="glass-panel rounded-2xl p-5 text-left hover:border-white/15 transition-colors">
            <div className="p-3 w-fit rounded-xl bg-accent-yellow/10 text-accent-yellow mb-4">
              <Sparkles size={20} />
            </div>
            <h3 className="font-bold text-base mb-1">Alter Ego</h3>
            <p className="text-xs text-zinc-400">Uncover your secret contrasting listening profile</p>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 w-full max-w-7xl mx-auto px-6 py-8 text-center text-xs text-zinc-600 border-t border-white/3">
        <p className="mb-2">MusicDNA is an independent analysis tool. Not affiliated with, sponsored by, or endorsed by Spotify.</p>
        <p>© 2026 MusicDNA. All rights reserved.</p>
      </footer>
    </div>
  );
}
