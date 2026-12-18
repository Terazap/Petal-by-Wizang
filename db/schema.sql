-- BurnGuard V1 Core Schema (Neon Postgres)

CREATE TABLE IF NOT EXISTS users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  clerk_user_id TEXT UNIQUE NOT NULL,
  email TEXT NOT NULL,
  plan TEXT NOT NULL DEFAULT 'free' CHECK (plan IN ('free', 'pro', 'scale', 'founding')),
  dodo_customer_id TEXT,
  monthly_check_limit INTEGER NOT NULL DEFAULT 2500,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  trial_value_usd NUMERIC(10, 4) NOT NULL DEFAULT 0.50,
  rules_json JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS api_keys (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  name TEXT NOT NULL,
  key_prefix TEXT NOT NULL,
  key_hash TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active', 'revoked')),
  last_used_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS check_logs (
  id BIGSERIAL PRIMARY KEY,
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  event_type TEXT NOT NULL CHECK (event_type IN ('signup', 'budget', 'usage')),
  verdict TEXT NOT NULL CHECK (verdict IN ('allow', 'block')),
  reason TEXT NOT NULL,
  identifier_hash TEXT NOT NULL,
  domain TEXT,
  model TEXT,
  cost_usd NUMERIC(12, 6) NOT NULL DEFAULT 0,
  est_saved_usd NUMERIC(12, 6) NOT NULL DEFAULT 0,
  latency_ms INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_check_logs_project_created
  ON check_logs (project_id, created_at DESC);

CREATE TABLE IF NOT EXISTS monthly_usage (
  project_id TEXT NOT NULL REFERENCES projects(id) ON DELETE CASCADE,
  month DATE NOT NULL,
  checks_count INTEGER NOT NULL DEFAULT 0,
  blocked_count INTEGER NOT NULL DEFAULT 0,
  est_saved_usd NUMERIC(12, 6) NOT NULL DEFAULT 0,
  PRIMARY KEY (project_id, month)
);
