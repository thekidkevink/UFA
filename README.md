# UFA League Hub

A modern full-stack university football league website with two clear experiences:

- Public view for fixtures, results, standings, team pages, player pages, match details, and leaderboards
- Admin view for secure login, team/player/referee management, and full match editing with lineups and events

The MVP runs immediately with built-in demo data, while `supabase/schema.sql` and `supabase/seed.sql` provide a clean path to move the data model into Supabase.

## Stack

- Frontend: React + React Router + Tailwind CSS + Vite
- Backend: Node.js + Express
- Data layer: in-memory seeded store for instant demo mode
- Database deliverables: Supabase-ready schema and seed SQL

## Features

- Energetic red/orange sports UI with responsive public pages
- Home page with latest results, upcoming fixtures, featured stats, and standings snapshot
- League standings with auto-calculated points and goal difference
- Fixtures, results, match detail pages, team pages, player pages, and stat leaderboards
- Match details with referee, lineups, goals, assists, cards, and substitutions
- Secure admin login using JWT
- Admin dashboard with quick overview cards
- Admin CRUD for teams, players, referees, and matches
- Match editor with team-linked dropdowns for lineups, goals, assists, cards, and substitutions
- Automatic standings and player stat recalculation after every saved match update

## Project Structure

```text
.
|-- client
|   |-- index.html
|   `-- src
|       |-- api.js
|       |-- App.jsx
|       |-- components
|       |-- layouts
|       |-- pages
|       |   |-- admin
|       |   `-- public
|       `-- styles.css
|-- server
|   |-- data
|   |   `-- demoLeague.js
|   |-- lib
|   |   |-- auth.js
|   |   `-- leagueService.js
|   `-- index.js
|-- supabase
|   |-- schema.sql
|   `-- seed.sql
|-- .env.example
|-- package.json
`-- README.md
```

## Local Setup

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy environment variables:

   ```bash
   Copy-Item .env.example .env
   ```

3. Start the app:

   ```bash
   npm run dev
   ```

4. Open:

- Frontend: `http://localhost:5173`
- API: `http://localhost:3001`

## Demo Admin Login

- Email: `admin@ufa.local`
- Password: `admin123`

These can be changed in `.env`.

## Build

```bash
npm run build
npm start
```

`npm run build` creates the frontend bundle in `dist/client`, and `npm start` serves the API plus the built frontend from Express.

## Supabase Notes

The app currently uses a seeded in-memory store so the MVP works without any external services. To migrate to Supabase:

1. Run `supabase/schema.sql`
2. Run `supabase/seed.sql`
3. Replace the in-memory store in `server/lib/leagueService.js` with Supabase queries while keeping the same API contract

## Main API Endpoints

- `POST /api/auth/login`
- `GET /api/overview`
- `GET /api/standings`
- `GET /api/fixtures`
- `GET /api/results`
- `GET /api/matches/:matchId`
- `GET /api/teams/:teamId`
- `GET /api/players/:playerId`
- `GET /api/leaderboards`
- `GET /api/admin/dashboard`
- `GET /api/admin/lookups`
- `POST|PUT|DELETE /api/admin/teams`
- `POST|PUT|DELETE /api/admin/players`
- `POST|PUT|DELETE /api/admin/referees`
- `POST|PUT|DELETE /api/admin/matches`
