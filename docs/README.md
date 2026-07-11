# ego100

A gamified self-discipline tracker. Users earn XP, level up, gain rank, and track a discipline score, with an optional mentor field.

## Stack
- **Client**: React + Vite
- **Server**: Node.js + Express
- **Database**: PostgreSQL

## Schema
`users` table:

| column           | type      | notes                        |
|------------------|-----------|-------------------------------|
| id               | serial    | primary key                  |
| name             | varchar   |                               |
| email            | varchar   | unique                       |
| level            | integer   | default 1                    |
| xp               | integer   | default 0, resets on level up |
| mentor           | varchar   | nullable                     |
| rank             | varchar   | E, D, C, B, A, S — derived from level |
| discipline_score | integer   | 0–100                        |
| created_at       | timestamp | default now()                |

There's also an `xp_events` table logging each XP gain for future history/analytics.

`quests` table:

| column     | type      | notes                              |
|------------|-----------|--------------------------------------|
| id         | serial    | primary key                        |
| user_id    | integer   | references users(id)               |
| title      | varchar   |                                     |
| type       | varchar   | daily, weekly, milestone, etc.     |
| completed  | boolean   | default false                      |
| locked     | boolean   | default false — prereq not yet met |
| due_date   | date      | nullable                           |
| xp_reward  | integer   | default 10                         |
| created_at | timestamp | default now()                      |

`weekly_reviews` table:

| column                 | type      | notes                                    |
|------------------------|-----------|--------------------------------------------|
| id                     | serial    | primary key                               |
| user_id                | integer   | references users(id)                      |
| week_start             | date      |                                            |
| week_end               | date      |                                            |
| locked                 | boolean   | default false — frozen once the week closes |
| completion_percentage  | numeric   | 0–100, derived from quests due that week  |
| created_at             | timestamp | default now()                             |

One review per user per `week_start` (enforced by a unique constraint). `completion_percentage` is computed server-side from the ratio of completed to total quests whose `due_date` falls in `[week_start, week_end]` — see `computeCompletionForWeek` in `server/models/weeklyReviewModel.js`.

`ai_companions` table (one per user):

| column       | type      | notes                                    |
|--------------|-----------|--------------------------------------------|
| id           | serial    | primary key                               |
| user_id      | integer   | references users(id), unique              |
| trust_score  | integer   | 0–100, default 50                         |
| current_mood | varchar   | distant, wary, neutral, warm, proud, devoted — derived from trust_score |
| voice_pack   | varchar   | king_voice, strategist_voice, monster_voice — see `server/services/characters.js` |
| created_at   | timestamp | default now()                             |

`trust_score` shifts automatically based on behavior, and `current_mood` is recomputed from it every time — see `server/services/moodService.js` for the thresholds:
- Completing a quest: `+3` trust
- Locking a weekly review at ≥80% completion: `+8` trust
- Locking a weekly review at <40% completion: `-8` trust

### Mentor characters

Each `voice_pack` maps to a character persona (name + signature quote), defined in `server/services/characters.js` and mirrored in `client/src/features/characters.js`:

| Character  | Voice ID          | Quote                          |
|------------|--------------------|----------------------------------|
| King       | king_voice         | "Don't disappoint me."          |
| Strategist | strategist_voice   | "Win with logic, not emotion."  |
| Monster    | monster_voice      | "Feed your ambition."           |

`PATCH /api/companions/user/:userId/voice-pack` validates against this list server-side.

## Setup

### 1. Database
```bash
createdb ego100
psql ego100 -f database/schema.sql
```

### 2. Server
```bash
cd server
cp .env.example .env   # edit with your PostgreSQL credentials
npm install
npm run dev
```
Runs on `http://localhost:4000`.

### 3. Client
```bash
cd client
npm install
npm run dev
```
Runs on `http://localhost:5173`, proxying `/api` requests to the server.

## API

| Method | Path                 | Description                     |
|--------|----------------------|----------------------------------|
| GET    | /api/users           | List all users                  |
| GET    | /api/users/:id       | Get one user                    |
| POST   | /api/users           | Create a user `{ name, email, mentor? }` |
| PATCH  | /api/users/:id       | Update fields on a user         |
| DELETE | /api/users/:id       | Delete a user                   |
| POST   | /api/users/:id/xp    | Add XP `{ amount, reason? }`, handles level-up + rank automatically |
| GET    | /api/quests/user/:userId | List a user's quests            |
| POST   | /api/quests          | Create a quest `{ user_id, title, type?, due_date?, xp_reward?, locked? }` |
| PATCH  | /api/quests/:id       | Update fields on a quest        |
| DELETE | /api/quests/:id       | Delete a quest                  |
| POST   | /api/quests/:id/complete | Mark complete + award XP to the owning user, atomically |
| GET    | /api/weekly-reviews/user/:userId | List a user's weekly reviews |
| POST   | /api/weekly-reviews  | Create a review `{ user_id, week_start, week_end }` — auto-computes completion % |
| POST   | /api/weekly-reviews/:id/recalculate | Re-derive completion % from current quest data (no-op if locked) |
| POST   | /api/weekly-reviews/:id/lock | Recalculate once more, then freeze the review |
| DELETE | /api/weekly-reviews/:id | Delete a review |
| GET    | /api/companions/user/:userId | Get (or auto-create) a user's companion |
| GET    | /api/companions/moods | List possible mood values |
| GET    | /api/companions/characters | List character personas (name, voice id, quote) |
| PATCH  | /api/companions/user/:userId/voice-pack | Set voice pack `{ voice_pack }` — validated against character list |
| POST   | /api/companions/user/:userId/trust | Manually nudge trust `{ delta, reason? }` — recomputes mood |

## Leveling logic

XP required to reach the next level is `Level × 100` — level 1 needs 100 XP, level 2 needs 200, level 20 needs 2000, and so on. Rank is derived from level:

- **E**: level 1+
- **D**: level 5+
- **C**: level 10+
- **B**: level 20+
- **A**: level 35+
- **S**: level 50+

See `server/services/xpService.js` to tune the curve.
