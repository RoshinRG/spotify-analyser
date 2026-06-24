export const GENRE_FAMILIES = {
  "Rock/Metal": ["rock", "metal", "punk", "grunge", "indie rock", "alt rock"],
  "Pop/Mainstream": ["pop", "dance-pop", "synth-pop", "indie pop", "teen pop"],
  "Hip-Hop/Rap": ["hip-hop", "rap", "trap", "drill", "r&b", "soul"],
  "Electronic/Dance": ["electronic", "house", "techno", "dubstep", "edm", "trance", "ambient", "synthwave"],
  "Folk/Indie": ["folk", "indie", "singer-songwriter", "acoustic", "bluegrass", "americana"],
  "Jazz/Soul": ["jazz", "soul", "funk", "blues", "neo-soul", "motown"],
  "Latin/Reggae": ["latin", "reggaeton", "salsa", "reggae", "bossa nova"],
  "Classical/Ambient": ["classical", "orchestral", "soundtrack", "ambient", "chill", "piano"]
};

export interface TrackData {
  id: string;
  name: string;
  artists: { id: string; name: string }[];
  popularity: number;
  album: {
    name: string;
    release_date: string;
    images: { url: string }[];
  };
}

export interface AudioFeatures {
  id: string;
  valence: number;
  energy: number;
  danceability: number;
  acousticness: number;
  instrumentalness: number;
}

export interface AnalysisResult {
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
  genreDiversity: number; // 0 to 1
  avgPopularity: number;
  releaseYearStats: {
    pre2015: number;
    post2024: number;
    midPeriod: number;
  };
}

export function analyzeListeningData(
  tracks: TrackData[],
  features: AudioFeatures[],
  artistGenreMap: Record<string, string[]>
): AnalysisResult {
  // 1. Calculate Mood Metrics (averages)
  const featuresMap = new Map(features.map(f => [f.id, f]));
  let totalValence = 0;
  let totalEnergy = 0;
  let totalDanceability = 0;
  let totalAcousticness = 0;
  let totalInstrumentalness = 0;
  let validFeaturesCount = 0;

  const trackMoods: { valence: number; energy: number; danceability: number }[] = [];

  for (const track of tracks) {
    const feat = featuresMap.get(track.id);
    if (feat) {
      totalValence += feat.valence;
      totalEnergy += feat.energy;
      totalDanceability += feat.danceability;
      totalAcousticness += feat.acousticness;
      totalInstrumentalness += feat.instrumentalness;
      validFeaturesCount++;
      trackMoods.push({
        valence: feat.valence,
        energy: feat.energy,
        danceability: feat.danceability
      });
    }
  }

  const moodMetrics = {
    valence: validFeaturesCount ? Math.round((totalValence / validFeaturesCount) * 100) : 50,
    energy: validFeaturesCount ? Math.round((totalEnergy / validFeaturesCount) * 100) : 50,
    danceability: validFeaturesCount ? Math.round((totalDanceability / validFeaturesCount) * 100) : 50,
    acousticness: validFeaturesCount ? Math.round((totalAcousticness / validFeaturesCount) * 100) : 20,
    instrumentalness: validFeaturesCount ? Math.round((totalInstrumentalness / validFeaturesCount) * 100) : 10,
  };

  // 2. Calculate Mood Variance (Standard deviation across tracks)
  let moodVariance = 0;
  if (trackMoods.length > 0) {
    const avgValence = totalValence / validFeaturesCount;
    const avgEnergy = totalEnergy / validFeaturesCount;
    const avgDance = totalDanceability / validFeaturesCount;

    const sumSquaredDiffs = trackMoods.reduce((acc, curr) => {
      const vDiff = Math.pow(curr.valence - avgValence, 2);
      const eDiff = Math.pow(curr.energy - avgEnergy, 2);
      const dDiff = Math.pow(curr.danceability - avgDance, 2);
      return acc + (vDiff + eDiff + dDiff) / 3;
    }, 0);

    const stdDev = Math.sqrt(sumSquaredDiffs / trackMoods.length);
    // Scale standard deviation to a 0-1 score where >0.2 is high variance
    moodVariance = stdDev;
  }

  // 3. Process Genres
  const genreCounts: Record<string, number> = {};
  let totalGenresAssigned = 0;

  for (const track of tracks) {
    // Collect all genres for all artists of the track
    for (const artist of track.artists) {
      const genres = artistGenreMap[artist.id] || [];
      for (const genre of genres) {
        genreCounts[genre] = (genreCounts[genre] || 0) + 1;
      }
    }
  }

  // Group into families
  const familyCounts: Record<string, number> = {};
  let totalFamilyMatches = 0;
  
  // Set up all families with 0 to start
  Object.keys(GENRE_FAMILIES).forEach(family => {
    familyCounts[family] = 0;
  });

  Object.entries(genreCounts).forEach(([genre, count]) => {
    let matched = false;
    Object.entries(GENRE_FAMILIES).forEach(([family, keywords]) => {
      if (keywords.some(kw => genre.toLowerCase().includes(kw))) {
        familyCounts[family] += count;
        totalFamilyMatches += count;
        matched = true;
      }
    });
  });

  // If no genre families matched, default to Pop or Rock based on simple text heuristics
  if (totalFamilyMatches === 0) {
    familyCounts["Pop/Mainstream"] = 1;
    totalFamilyMatches = 1;
  }

  const genreDna = Object.entries(familyCounts)
    .map(([family, count]) => ({
      family,
      count,
      percentage: totalFamilyMatches ? Math.round((count / totalFamilyMatches) * 100) : 0
    }))
    .filter(g => g.count > 0)
    .sort((a, b) => b.count - a.count);

  // 4. Calculate Genre Diversity (Herfindahl-Hirschman Index - HHI)
  // HHI = sum of squared shares. HHI of 1 = complete concentration (one genre), 0.1 = high diversity.
  let sumSquaredShares = 0;
  genreDna.forEach(g => {
    const share = g.percentage / 100;
    sumSquaredShares += share * share;
  });
  
  // Diversity score from 0 (homogeneous) to 1 (highly eclectic)
  const genreDiversity = 1 - sumSquaredShares;

  // 5. Popularity
  const totalPopularity = tracks.reduce((acc, curr) => acc + curr.popularity, 0);
  const avgPopularity = tracks.length ? totalPopularity / tracks.length : 50;

  // 6. Release Year Distribution
  let pre2015 = 0;
  let post2024 = 0;
  let midPeriod = 0;

  tracks.forEach(track => {
    const yearStr = track.album.release_date.split('-')[0];
    const year = parseInt(yearStr, 10);
    if (!isNaN(year)) {
      if (year < 2015) pre2015++;
      else if (year >= 2024) post2024++;
      else midPeriod++;
    }
  });

  const totalTracksWithDate = tracks.length || 1;
  const releaseYearStats = {
    pre2015: Math.round((pre2015 / totalTracksWithDate) * 100),
    post2024: Math.round((post2024 / totalTracksWithDate) * 100),
    midPeriod: Math.round((midPeriod / totalTracksWithDate) * 100),
  };

  // 7. Determine Archetype
  let archetype = "The Explorer";
  let emoji = "🧭";
  let description = "You have an eclectic, open-minded taste that knows no bounds. You drift between genres effortlessly, seeking out interesting sounds from every corner of the musical universe.";

  // Prioritized checks
  if (genreDiversity > 0.72) {
    archetype = "The Explorer";
    emoji = "🧭";
    description = "Your taste is highly eclectic. You gather sounds from all genres, creating an incredibly diverse, boundary-pushing audio DNA.";
  } else if (moodVariance > 0.28) {
    archetype = "The Mood Shifter";
    emoji = "🎭";
    description = "You experience music as an emotional roller coaster. Your queue hops from high-energy hype tracks to low-key introspective melodies within minutes.";
  } else if (genreDna.length > 0 && genreDna[0].percentage >= 48) {
    const topGenreFamily = genreDna[0].family;
    archetype = "The Genre Purist";
    emoji = "🛡️";
    description = `You know what you love and stick to it. Over half of your listening history is centered on ${topGenreFamily}, making you a true connoisseur of your favorite scene.`;
  } else if (releaseYearStats.pre2015 >= 60) {
    archetype = "The Nostalgia Seeker";
    emoji = "⏳";
    description = "You feel most at home in the soundscapes of the past. Your queue is populated by classics, retro jams, and golden era tunes from before 2015.";
  } else if (releaseYearStats.post2024 >= 55) {
    archetype = "The Trend Chaser";
    emoji = "🔥";
    description = "You live on the bleeding edge of the music scene. Always listening to the latest releases, fresh drops, and chart-topping hits.";
  } else if (moodMetrics.valence < 42 && moodMetrics.energy < 46) {
    archetype = "The Melancholy Soul";
    emoji = "🌧️";
    description = "You appreciate the beauty in sadness. Your library is a sanctuary of low-tempo, emotional, and introspective tracks that hit right in the feelings.";
  } else if (moodMetrics.energy > 72 && moodMetrics.danceability > 68) {
    archetype = "The Energy Addict";
    emoji = "⚡";
    description = "You use music as fuel. Rhythmic, high-tempo, and electric tracks dominate your listening, keeping your adrenaline pumping.";
  } else if (avgPopularity < 42) {
    archetype = "The Underground Artist";
    emoji = "🕵️";
    description = "You steer clear of the mainstream charts. You are a sonic pioneer, finding hidden gems and indie artists that most people have never heard of.";
  } else {
    // Fallback if none of the thresholds are hit cleanly
    archetype = "The Explorer";
    emoji = "🧭";
    description = "You have an eclectic, open-minded taste that knows no bounds. You drift between genres effortlessly, seeking out interesting sounds from every corner.";
  }

  // 8. Persona details based on archetype
  const PERSONA_DETAILS: Record<string, {
    alterEgo: string;
    alterEgoEmoji: string;
    contradiction: string;
    hiddenStrength: string;
  }> = {
    "The Explorer": {
      alterEgo: "The Precision Listener",
      alterEgoEmoji: "🎯",
      contradiction: "You seek endless variety but keep that one comfort album on an infinite loop.",
      hiddenStrength: "Possesses a mental map of micro-genres that would baffle professional critics."
    },
    "The Mood Shifter": {
      alterEgo: "The Vibe Architect",
      alterEgoEmoji: "🧱",
      contradiction: "You'll transition from sobbing to industrial techno in a span of three minutes.",
      hiddenStrength: "Adapts to any social frequency instantly — the ultimate playlist curator."
    },
    "The Genre Purist": {
      alterEgo: "The Melodic Rebel",
      alterEgoEmoji: "🎸",
      contradiction: "Claims they only listen to one genre, but secretly hums top-40 pop hits in the shower.",
      hiddenStrength: "An encyclopedic knowledge of their favorite scene's deepest, most forgotten cuts."
    },
    "The Nostalgia Seeker": {
      alterEgo: "The Future Chaser",
      alterEgoEmoji: "🚀",
      contradiction: "Lives in the golden eras of music, yet is the first to adopt futuristic audio gear.",
      hiddenStrength: "Finds timeless emotional qualities in melodies that others dismiss as outdated."
    },
    "The Trend Chaser": {
      alterEgo: "The Timeless Romantic",
      alterEgoEmoji: "🥀",
      contradiction: "Always on the bleeding edge of the charts, but secretly harbors a playlist of classical piano.",
      hiddenStrength: "Fingers are constantly on the pulse of cultural shifts and upcoming stars."
    },
    "The Melancholy Soul": {
      alterEgo: "The Euphoric Dreamer",
      alterEgoEmoji: "✨",
      contradiction: "Plays heartbreakingly sad songs while cooking breakfast or at the gym.",
      hiddenStrength: "Incredibly comfortable in emotional depths where most people fear to tread."
    },
    "The Energy Addict": {
      alterEgo: "The Introspective Night Owl",
      alterEgoEmoji: "🦉",
      contradiction: "Listens to 140 BPM hyperpop while trying to read a book or fall asleep.",
      hiddenStrength: "Finds profound depth and meaning in intense beats that others just dance to."
    },
    "The Underground Artist": {
      alterEgo: "The Arena Rocker",
      alterEgoEmoji: "🏟️",
      contradiction: "Only listens to artists with <10k monthly listeners, yet knows every lyric of mainstream stadium anthems.",
      hiddenStrength: "Finds the absolute diamonds in the rough years before they enter the cultural mainstream."
    }
  };

  const persona = PERSONA_DETAILS[archetype] || PERSONA_DETAILS["The Explorer"];

  return {
    archetype,
    emoji,
    description,
    ...persona,
    moodMetrics,
    genreDna,
    genreDiversity,
    avgPopularity,
    releaseYearStats
  };
}
