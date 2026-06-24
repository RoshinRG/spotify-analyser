# MusicDNA 🧬 — Spotify Personality Analyzer

MusicDNA is a premium, glassmorphic web application that connects with Spotify to analyze listening habits, calculate a comprehensive musical profile, and generate beautiful, dynamic social media sharing cards.

Live Demo Repository: **[github.com/RoshinRG/spotify-analyser](https://github.com/RoshinRG/spotify-analyser)**

---

## 🌟 Key Features

*   **8 Musical Archetypes:** Classifies users into distinct categories (e.g., *The Explorer*, *The Genre Purist*, *The Trendsetter*) using Spotify's audio features (valence, energy, acousticness, danceability) and the Herfindahl-Hirschman Index (HHI) for genre diversity.
*   **Mood Spectrum:** Maps the emotional spectrum (Valence vs. Energy) and tracks emotional swings via standard deviation metrics.
*   **Genre DNA:** Displays a visual representation of your top genres.
*   **Secret Alter Ego:** Pinpoints contrasting listening dimensions in your tastes.
*   **Dynamic Social Share Cards:** Renders 1080x1080px shareable images on the fly via **Vercel Satori** and `@resvg/resvg-js`.
*   **Persisted Sharing (`/share/[id]`):** Saves personality records in Supabase PostgreSQL, allowing users to share their MusicDNA profile with public link previews.

---

## 🛠️ Technology Stack

*   **Framework:** Next.js (App Router, Turbopack)
*   **Styling:** Tailwind CSS v4 (Glassmorphic cards, custom keyframe glow animations)
*   **Charts:** Recharts (Interactive Radar & Pie Charts)
*   **Database:** Supabase PostgreSQL (direct pooled client connections via `pg`)
*   **Image Generation:** Vercel Satori (HTML/CSS to SVG) & `@resvg/resvg-js` (SVG to PNG)
*   **Icons:** Lucide React

---

## 🚀 Getting Started

### 1. Clone & Install Dependencies

```bash
git clone https://github.com/RoshinRG/spotify-analyser.git
cd spotify-analyser
npm install
```

### 2. Configure Environment Variables (`.env`)

Create a `.env` file in the root directory and configure the following variables:

```env
# Spotify Developer Credentials (https://developer.spotify.com/dashboard)
SPOTIFY_CLIENT_ID=your_spotify_client_id
SPOTIFY_CLIENT_SECRET=your_spotify_client_secret
SPOTIFY_REDIRECT_URI=http://localhost:3000/api/auth/callback

# Session Secret (used to encrypt cookies)
SESSION_SECRET=your_session_secret

# Next.js Public URL
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Supabase Configurations
NEXT_PUBLIC_SUPABASE_URL=https://myfzevqpvrxlbowdoeft.supabase.co
DATABASE_URL=postgresql://postgres:your_db_password@db.myfzevqpvrxlbowdoeft.supabase.co:5432/postgres

SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

---

## 💾 Database Schema & Migrations

To manage the remote Supabase database using the Supabase CLI, run the following:

### Link to Remote Supabase Project
```bash
npx supabase link --project-ref myfzevqpvrxlbowdoeft
```

### Create a New Migration
```bash
npx supabase migration new new-migration
```

### Push Migrations to Database
```bash
npx supabase db push
```

---

## 🧑‍💻 Development & Production Builds

### Run local dev server
```bash
npm run dev
```

### Build for Production
```bash
npm run build
```

### Start production build
```bash
npm start
```

---

## 🔒 Security & Privacy

*   **Cookie Sessions:** Spotify Access and Refresh Tokens are stored inside cryptographically signed, encrypted, `httpOnly` session cookies.
*   **Direct Database Access:** Direct database connections use secure PostgreSQL connection pooling via the server-side `pg` library, meaning database keys are never exposed to the client.
