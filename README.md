# Outwork

Track your body. Train with intent.

A mobile-first Progressive Web App for body weight tracking, workout logging, and health calculators.

## Stack

- **Next.js 16** — App Router, TypeScript
- **Tailwind CSS 4** — Dark mode first UI
- **Dexie.js** — IndexedDB local-first storage (offline)
- **Supabase** — Auth + Postgres profile sync
- **Recharts** — Weight trend visualization
- **Serwist** (`@serwist/turbopack`) — PWA service worker, works with Next.js 16 Turbopack

## Getting Started

1. Copy env and add your Supabase project keys:

```bash
cp .env.example .env.local
```

2. In the [Supabase SQL editor](https://supabase.com/dashboard), run `supabase/migrations/20260526000000_initial.sql`.

3. Under **Authentication → URL configuration**, set:
   - Site URL: `http://localhost:3000`
   - Redirect URLs: `http://localhost:3000/auth/callback`

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). You will be redirected to sign in.

## Features

### Auth (Current)
- Email/password sign up and sign in
- Protected routes via middleware
- Profile synced to Supabase `profiles` table
- Local IndexedDB scoped per user

### Phase 1 (Current)
- Weight tracking with 7-day moving average
- Weight trend graph (60-day view)
- Workout session logging
- Progressive overload hints (previous session data)
- Personal record tracking
- Workout streaks

### Phase 2 (Current)
- Health calculators (BMI, TDEE, Protein, Body Fat, Goal Pace)
- Dashboard with quick actions and insights
- Profile preferences (units, calorie target, body stats)

### Phase 3 (Planned)
- Full cloud sync for weight entries and workouts
- Export/import
- Advanced analytics

## Data Storage

All data is stored locally in IndexedDB via Dexie. No account required. Data persists across sessions and works offline after first load.

## PWA

Install on mobile via "Add to Home Screen". Serwist serves the service worker at `/serwist/sw.js` and caches the app shell for offline use.

## Project Structure

```
src/
├── app/              # Next.js pages (Dashboard, Weight, Workout, Calculators, Profile)
├── components/       # UI, layout, feature components
└── lib/
    ├── db/           # Dexie database setup
    ├── types/        # TypeScript interfaces
    └── utils/        # Weight, workout, calculator logic
```

## Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server |
| `npm run build` | Production build |
| `npm run start` | Start production server |
| `npm run lint` | Run ESLint |
