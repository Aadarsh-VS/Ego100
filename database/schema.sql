-- ego100 database schema

CREATE TABLE IF NOT EXISTS users (
  id                SERIAL PRIMARY KEY,
  name              VARCHAR(100) NOT NULL,
  email             VARCHAR(255) NOT NULL UNIQUE,
  level             INTEGER NOT NULL DEFAULT 1,
  xp                INTEGER NOT NULL DEFAULT 0,
  mentor            VARCHAR(100),
  rank              VARCHAR(50) NOT NULL DEFAULT 'E',
  discipline_score  INTEGER NOT NULL DEFAULT 0 CHECK (discipline_score BETWEEN 0 AND 100),
  created_at        TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_users_rank ON users(rank);
CREATE INDEX IF NOT EXISTS idx_users_level ON users(level);

-- optional: a log of discipline/xp events, useful for history + charts later
CREATE TABLE IF NOT EXISTS xp_events (
  id          SERIAL PRIMARY KEY,
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  amount      INTEGER NOT NULL,
  reason      VARCHAR(255),
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_xp_events_user ON xp_events(user_id);

-- seed rank thresholds as a reference table (E -> S, like a leveling system)
-- ranks: E, D, C, B, A, S — driven by level in application logic, not enforced here.

CREATE TABLE IF NOT EXISTS quests (
  id          SERIAL PRIMARY KEY,
  user_id     INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  title       VARCHAR(255) NOT NULL,
  type        VARCHAR(50) NOT NULL DEFAULT 'daily',   -- e.g. daily, weekly, milestone
  completed   BOOLEAN NOT NULL DEFAULT false,
  locked      BOOLEAN NOT NULL DEFAULT false,          -- e.g. prerequisite not yet met
  due_date    DATE,
  xp_reward   INTEGER NOT NULL DEFAULT 10,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_quests_user ON quests(user_id);
CREATE INDEX IF NOT EXISTS idx_quests_completed ON quests(completed);

CREATE TABLE IF NOT EXISTS weekly_reviews (
  id                    SERIAL PRIMARY KEY,
  user_id               INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  week_start            DATE NOT NULL,
  week_end              DATE NOT NULL,
  locked                BOOLEAN NOT NULL DEFAULT false,   -- true once the week has closed out
  completion_percentage NUMERIC(5,2) NOT NULL DEFAULT 0 CHECK (completion_percentage BETWEEN 0 AND 100),
  created_at            TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, week_start)
);

CREATE INDEX IF NOT EXISTS idx_weekly_reviews_user ON weekly_reviews(user_id);
CREATE INDEX IF NOT EXISTS idx_weekly_reviews_week ON weekly_reviews(week_start);

CREATE TABLE IF NOT EXISTS ai_companions (
  id            SERIAL PRIMARY KEY,
  user_id       INTEGER NOT NULL UNIQUE REFERENCES users(id) ON DELETE CASCADE,
  trust_score   INTEGER NOT NULL DEFAULT 50 CHECK (trust_score BETWEEN 0 AND 100),
  current_mood  VARCHAR(30) NOT NULL DEFAULT 'neutral',
  voice_pack    VARCHAR(50) NOT NULL DEFAULT 'king_voice',
  created_at    TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_ai_companions_user ON ai_companions(user_id);
