'use client';

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { 
  Music, LogOut, Download, Sparkles, Smile, Compass, 
  Disc, Award, AlertCircle, RefreshCw, Flame, HelpCircle,
  Share2, Check
} from 'lucide-react';
import { 
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, 
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip 
} from 'recharts';

interface DashboardClientProps {
  user: {
    id: string;
    name: string;
    email: string;
    image: string;
  };
}

interface AnalysisData {
  archetype: string;
  emoji: string;
  description: string;
  alterEgo: string;
  alterEgoEmoji: string;
  contradiction: string;
  hiddenStrength: string;
  moodMetrics: {
    valence: number;
    energy: number;
    danceability: number;
    acousticness: number;
    instrumentalness: number;
  };
  genreDna: { family: string; count: number; percentage: number }[];
  genreDiversity: number;
  avgPopularity: number;
  releaseYearStats: {
    pre2015: number;
    post2024: number;
    midPeriod: number;
  };
}

interface TopTrack {
  id: string;
  name: string;
  artists: string;
  albumName: string;
  image: string;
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

const LOADING_STEPS = [
  "Tuning into your frequency...",
  "Gathering your top tracks...",
  "Decoding your genre DNA...",
  "Mapping your mood spectrum...",
  "Uncovering your musical alter ego...",
];

export default function DashboardClient({ user }: DashboardClientProps) {
  const [loading, setLoading] = useState(true);
  const [loadingStep, setLoadingStep] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [analysisData, setAnalysisData] = useState<AnalysisData | null>(null);
  const [personalityId, setPersonalityId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [topTracks, setTopTracks] = useState<TopTrack[]>([]);
  const [isDownloading, setIsDownloading] = useState(false);

  // Loading animation cycle
  useEffect(() => {
    if (!loading) return;
    const interval = setInterval(() => {
      setLoadingStep((prev) => (prev + 1) % LOADING_STEPS.length);
    }, 1100);
    return () => clearInterval(interval);
  }, [loading]);

  // Fetch analysis data
  useEffect(() => {
    async function fetchData() {
      try {
        const response = await fetch('/api/analyze');
        if (!response.ok) {
          const errData = await response.json();
          throw new Error(errData.error || 'Failed to analyze data');
        }
        const data = await response.json();
        
        // Artificial delay so user experiences the premium loading sequence
        setTimeout(() => {
          setAnalysisData(data.analysis);
          setPersonalityId(data.personalityId || null);
          setTopTracks(data.topTracks);
          setLoading(false);
        }, 3000);
      } catch (err: any) {
        console.error(err);
        setError(err.message || 'An error occurred during analysis.');
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  // Clipboard copy flow
  const handleCopyShareLink = () => {
    if (!personalityId) return;
    const shareUrl = `${window.location.origin}/share/${personalityId}`;
    navigator.clipboard.writeText(shareUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Card download flow
  const handleDownloadCard = async () => {
    if (!analysisData || isDownloading) return;
    setIsDownloading(true);

    try {
      const topGenresStr = analysisData.genreDna
        .slice(0, 3)
        .map((g) => g.family)
        .join(',');

      const params = new URLSearchParams({
        name: user.name,
        archetype: analysisData.archetype,
        emoji: analysisData.emoji,
        alterEgo: analysisData.alterEgo,
        alterEgoEmoji: analysisData.alterEgoEmoji,
        contradiction: analysisData.contradiction,
        valence: analysisData.moodMetrics.valence.toString(),
        energy: analysisData.moodMetrics.energy.toString(),
        danceability: analysisData.moodMetrics.danceability.toString(),
        genres: topGenresStr,
        avatar: user.image,
      });

      const response = await fetch(`/api/card?${params.toString()}`);
      if (!response.ok) throw new Error('Failed to generate image');
      
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${user.name.replace(/\s+/g, '-')}-MusicDNA.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert('Failed to download card. Please try again.');
    } finally {
      setIsDownloading(false);
    }
  };

  // 1. Render Loading State
  if (loading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#070714] text-white">
        <div className="relative mb-8">
          {/* Pulsing vinyl record icon */}
          <div className="absolute inset-0 rounded-full border-4 border-spotify/20 scale-125 animate-pulse" />
          <div className="relative p-8 rounded-full bg-spotify/15 text-spotify animate-spin duration-1000">
            <Disc size={64} className="animate-pulse" />
          </div>
        </div>
        <div className="text-xl font-bold tracking-wide glow-green text-spotify h-8 mb-2">
          {LOADING_STEPS[loadingStep]}
        </div>
        <div className="text-zinc-500 text-sm">Please keep this tab open</div>
      </div>
    );
  }

  // 2. Render Error State
  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-[#070714] text-white px-6">
        <div className="p-4 rounded-full bg-red-500/10 text-red-500 mb-6 border border-red-500/20">
          <AlertCircle size={48} />
        </div>
        <h1 className="text-2xl font-bold mb-3">Analysis Failed</h1>
        <p className="text-zinc-400 max-w-md text-center mb-8">{error}</p>
        <a 
          href="/" 
          className="px-6 py-3 bg-white/10 rounded-full text-white font-semibold hover:bg-white/15 transition-colors"
        >
          Return Home
        </a>
      </div>
    );
  }

  if (!analysisData) return null;

  // Prepare radar chart data
  const radarData = [
    { subject: 'Valence', value: analysisData.moodMetrics.valence, fullMark: 100 },
    { subject: 'Energy', value: analysisData.moodMetrics.energy, fullMark: 100 },
    { subject: 'Danceability', value: analysisData.moodMetrics.danceability, fullMark: 100 },
    { subject: 'Acousticness', value: analysisData.moodMetrics.acousticness, fullMark: 100 },
    { subject: 'Instrumentalness', value: analysisData.moodMetrics.instrumentalness, fullMark: 100 },
  ];

  // Prepare pie chart data
  const pieData = analysisData.genreDna.map((g) => ({
    name: g.family,
    value: g.count,
    percentage: g.percentage,
  }));

  return (
    <div className="relative min-h-screen bg-[#070714] text-white pb-16">
      {/* Background Glowing Blobs */}
      <div className="absolute top-0 right-0 w-[450px] h-[450px] rounded-full bg-spotify/10 blur-[130px] pointer-events-none" />
      <div className="absolute bottom-10 left-0 w-[400px] h-[400px] rounded-full bg-accent-pink/10 blur-[130px] pointer-events-none" />

      {/* Header */}
      <header className="sticky top-0 z-50 glass-panel border-b border-white/5 py-4 px-6 mb-8">
        <div className="max-w-7xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2 text-xl font-bold">
            <span className="text-spotify glow-green">MusicDNA</span>
            <span>🧬</span>
          </div>

          <div className="flex items-center gap-4">
            <div className="flex items-center gap-3">
              {user.image ? (
                <Image 
                  src={user.image} 
                  alt={user.name} 
                  width={36} 
                  height={36} 
                  className="rounded-full border border-white/10"
                />
              ) : (
                <div className="w-9 h-9 rounded-full bg-spotify/20 border border-spotify/30 flex items-center justify-center font-bold text-spotify">
                  {user.name.charAt(0).toUpperCase()}
                </div>
              )}
              <span className="hidden sm:inline text-sm font-medium text-zinc-300">{user.name}</span>
            </div>

            <a 
              href="/api/auth/logout" 
              className="p-2 rounded-lg hover:bg-white/5 text-zinc-400 hover:text-white transition-colors"
              title="Logout"
            >
              <LogOut size={18} />
            </a>
          </div>
        </div>
      </header>

      {/* Dashboard Grid */}
      <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 lg:grid-cols-12 gap-8 relative z-10">
        
        {/* Left Side: Hero Archetype Card (Col Span 5) */}
        <div className="lg:col-span-5 flex flex-col gap-8">
          
          {/* Main Archetype Card */}
          <div className="glass-panel rounded-3xl p-8 border border-white/8 relative overflow-hidden flex flex-col justify-between min-h-[460px]">
            <div className="absolute top-0 right-0 w-48 h-48 bg-spotify/15 rounded-full blur-3xl pointer-events-none" />
            
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-spotify/20 bg-spotify/5 text-spotify text-xs font-semibold uppercase tracking-wider mb-6">
                <Compass size={12} />
                <span>Your Archetype</span>
              </div>

              <div className="flex items-baseline gap-4 mb-4">
                <span className="text-6xl">{analysisData.emoji}</span>
                <h1 className="text-4xl md:text-5xl font-extrabold text-spotify glow-green tracking-tight">
                  {analysisData.archetype}
                </h1>
              </div>

              <p className="text-zinc-300 leading-relaxed mb-8">
                {analysisData.description}
              </p>
            </div>

            <div className="flex flex-col gap-3">
              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={handleDownloadCard}
                  disabled={isDownloading}
                  className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-spotify text-[#070714] font-bold rounded-xl shadow-[0_0_20px_rgba(29,185,84,0.15)] hover:scale-[1.02] active:scale-[0.98] transition-all disabled:opacity-50 text-sm cursor-pointer"
                >
                  {isDownloading ? (
                    <RefreshCw className="animate-spin" size={16} />
                  ) : (
                    <Download size={16} />
                  )}
                  <span>{isDownloading ? 'Generating...' : 'Download Card'}</span>
                </button>
                {personalityId && (
                  <button
                    onClick={handleCopyShareLink}
                    className="flex-1 flex items-center justify-center gap-2 py-3.5 bg-white/5 border border-white/10 hover:bg-white/10 text-white font-bold rounded-xl hover:scale-[1.02] active:scale-[0.98] transition-all text-sm cursor-pointer"
                  >
                    {copied ? <Check size={16} className="text-spotify" /> : <Share2 size={16} />}
                    <span>{copied ? 'Link Copied! 🧬' : 'Copy Share Link'}</span>
                  </button>
                )}
              </div>
              <div className="text-center text-xs text-zinc-500">
                1080x1080px card or public web URL for social sharing
              </div>
            </div>
          </div>

          {/* Alter Ego Persona */}
          <div className="glass-panel rounded-3xl p-8 border border-white/8 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 bg-accent-pink/10 rounded-full blur-3xl pointer-events-none" />
            
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-accent-pink/20 bg-accent-pink/5 text-accent-pink text-xs font-semibold uppercase tracking-wider mb-6">
              <Sparkles size={12} />
              <span>Music Alter Ego</span>
            </div>

            <div className="flex items-baseline gap-3 mb-3">
              <span className="text-3xl">{analysisData.alterEgoEmoji}</span>
              <h2 className="text-2xl font-bold tracking-tight">
                {analysisData.alterEgo}
              </h2>
            </div>

            <div className="space-y-4">
              <div>
                <span className="text-xs font-bold text-accent-pink tracking-wider uppercase">The Contradiction</span>
                <p className="text-zinc-300 text-sm mt-1">{analysisData.contradiction}</p>
              </div>
              <div>
                <span className="text-xs font-bold text-spotify tracking-wider uppercase">Hidden Strength</span>
                <p className="text-zinc-300 text-sm mt-1">{analysisData.hiddenStrength}</p>
              </div>
            </div>
          </div>

        </div>

        {/* Right Side: Charts & Top Tracks (Col Span 7) */}
        <div className="lg:col-span-7 flex flex-col gap-8">
          
          {/* Visualizations row: Mood and Genre */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            
            {/* Mood Spectrum Radar Chart */}
            <div className="glass-panel rounded-3xl p-6 border border-white/8 flex flex-col">
              <div className="flex items-center gap-2 mb-6">
                <Smile size={18} className="text-accent-pink" />
                <h3 className="font-bold text-base">Mood Spectrum</h3>
              </div>

              <div className="w-full h-[240px] flex items-center justify-center">
                <ResponsiveContainer width="100%" height="100%">
                  <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                    <PolarGrid stroke="rgba(255,255,255,0.08)" />
                    <PolarAngleAxis 
                      dataKey="subject" 
                      tick={{ fill: '#9ca3af', fontSize: 10 }}
                    />
                    <PolarRadiusAxis 
                      angle={30} 
                      domain={[0, 100]} 
                      tick={{ fill: '#6b7280', fontSize: 8 }}
                      axisLine={false}
                    />
                    <Radar
                      name="Mood"
                      dataKey="value"
                      stroke="#ff006e"
                      fill="#ff006e"
                      fillOpacity={0.25}
                    />
                  </RadarChart>
                </ResponsiveContainer>
              </div>

              {/* Mini Indicators */}
              <div className="grid grid-cols-3 gap-2 mt-4 text-center">
                <div className="p-2 rounded-xl bg-white/2 border border-white/4">
                  <span className="text-[10px] text-zinc-500 uppercase tracking-wider block">Happiness</span>
                  <span className="text-sm font-bold text-accent-pink">{analysisData.moodMetrics.valence}%</span>
                </div>
                <div className="p-2 rounded-xl bg-white/2 border border-white/4">
                  <span className="text-[10px] text-zinc-500 uppercase tracking-wider block">Energy</span>
                  <span className="text-sm font-bold text-accent-yellow">{analysisData.moodMetrics.energy}%</span>
                </div>
                <div className="p-2 rounded-xl bg-white/2 border border-white/4">
                  <span className="text-[10px] text-zinc-500 uppercase tracking-wider block">Dance</span>
                  <span className="text-sm font-bold text-accent-cyan">{analysisData.moodMetrics.danceability}%</span>
                </div>
              </div>
            </div>

            {/* Genre DNA Pie Chart */}
            <div className="glass-panel rounded-3xl p-6 border border-white/8 flex flex-col">
              <div className="flex items-center gap-2 mb-6">
                <Disc size={18} className="text-accent-cyan" />
                <h3 className="font-bold text-base">Genre DNA</h3>
              </div>

              <div className="w-full h-[180px] flex items-center justify-center relative">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={pieData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={70}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {pieData.map((entry, index) => (
                        <Cell 
                          key={`cell-${index}`} 
                          fill={GENRE_COLORS[entry.name] || '#6b7280'} 
                        />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{ background: '#0b0b1e', borderColor: 'rgba(255,255,255,0.1)', color: '#fff', borderRadius: '12px' }}
                      itemStyle={{ color: '#fff' }}
                      formatter={(value: any, name: any, props: any) => [`${props.payload.percentage}%`, name]}
                    />
                  </PieChart>
                </ResponsiveContainer>
                {/* Text in the middle of donut */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-2xl font-black">{pieData.length}</span>
                  <span className="text-[9px] text-zinc-500 uppercase tracking-widest">Families</span>
                </div>
              </div>

              {/* Color legend list */}
              <div className="space-y-2 max-h-[110px] overflow-y-auto mt-4 pr-1 scrollbar-thin">
                {pieData.map((genre, idx) => (
                  <div key={idx} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div 
                        className="w-2.5 h-2.5 rounded-full" 
                        style={{ backgroundColor: GENRE_COLORS[genre.name] || '#6b7280' }}
                      />
                      <span className="text-zinc-300 font-medium">{genre.name}</span>
                    </div>
                    <span className="text-zinc-500 font-semibold">{genre.percentage}%</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Top 5 Songs */}
          <div className="glass-panel rounded-3xl p-8 border border-white/8">
            <div className="flex items-center gap-2 mb-6">
              <Award size={18} className="text-spotify" />
              <h3 className="font-bold text-base">Your Heavy Rotations</h3>
            </div>

            <div className="space-y-4">
              {topTracks.map((track, idx) => (
                <div 
                  key={track.id} 
                  className="flex items-center justify-between p-3 rounded-2xl bg-white/1 hover:bg-white/3 border border-white/3 transition-colors group"
                >
                  <div className="flex items-center gap-4">
                    <span className="w-5 text-center font-bold text-sm text-zinc-600 group-hover:text-spotify transition-colors">
                      {idx + 1}
                    </span>
                    {track.image ? (
                      <Image 
                        src={track.image} 
                        alt={track.albumName} 
                        width={48} 
                        height={48} 
                        className="rounded-lg border border-white/5 shadow-md"
                      />
                    ) : (
                      <div className="w-12 h-12 bg-white/5 border border-white/10 rounded-lg flex items-center justify-center">
                        <Music size={18} className="text-zinc-600" />
                      </div>
                    )}
                    <div className="min-w-0">
                      <h4 className="font-bold text-sm truncate text-white max-w-[200px] sm:max-w-[320px]">
                        {track.name}
                      </h4>
                      <p className="text-xs text-zinc-400 truncate max-w-[200px] sm:max-w-[320px]">
                        {track.artists}
                      </p>
                    </div>
                  </div>

                  <span className="hidden sm:inline text-xs text-zinc-500 max-w-[150px] truncate">
                    {track.albumName}
                  </span>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
