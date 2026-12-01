CREATE TABLE IF NOT EXISTS plans (
  key TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  monthly TEXT NOT NULL,
  yearly TEXT NOT NULL,
  credits INTEGER NOT NULL CHECK(credits >= 0),
  file_limit INTEGER NOT NULL CHECK(file_limit > 0),
  storage_gb INTEGER NOT NULL CHECK(storage_gb >= 0),
  ads INTEGER NOT NULL CHECK(ads IN (0, 1))
);
INSERT OR IGNORE INTO plans VALUES
  ('free','Free','₹0','₹0',50,5,1,1),
  ('plus','Plus','₹149','₹999',500,50,5,0),
  ('pro','Pro','₹299','₹2,499',2000,200,25,0),
  ('business','Business','₹999/user','₹8,999/user',6000,500,100,0);
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE COLLATE NOCASE,
  password_hash TEXT NOT NULL,
  role TEXT NOT NULL DEFAULT 'member' CHECK(role IN ('member','admin')),
  plan TEXT NOT NULL DEFAULT 'free' REFERENCES plans(key),
  extra INTEGER NOT NULL DEFAULT 0 CHECK(extra >= 0),
  created INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS sessions (
  token_hash TEXT PRIMARY KEY,
  account_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  expires INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS sessions_expiration ON sessions(expires);
CREATE TABLE IF NOT EXISTS ai_costs (
  operation TEXT PRIMARY KEY,
  credits INTEGER NOT NULL CHECK(credits > 0)
);
INSERT OR IGNORE INTO ai_costs VALUES ('question',1),('summary',3),('translate',5);
CREATE TABLE IF NOT EXISTS ai_jobs (
  account_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  request_key TEXT NOT NULL,
  body_digest TEXT NOT NULL,
  operation TEXT NOT NULL REFERENCES ai_costs(operation),
  status TEXT NOT NULL CHECK(status IN ('pending','complete','refunded')),
  month TEXT NOT NULL,
  cost INTEGER NOT NULL,
  monthly_used INTEGER NOT NULL,
  extra_used INTEGER NOT NULL,
  created INTEGER NOT NULL,
  response BLOB,
  completed INTEGER,
  PRIMARY KEY (account_id, request_key)
);
CREATE INDEX IF NOT EXISTS ai_jobs_spend ON ai_jobs(account_id,month,status);
CREATE INDEX IF NOT EXISTS ai_jobs_cleanup ON ai_jobs(status,created);
CREATE INDEX IF NOT EXISTS ai_jobs_result ON ai_jobs(completed) WHERE response IS NOT NULL;
CREATE TABLE IF NOT EXISTS sponsors (
  id TEXT PRIMARY KEY,
  placement TEXT NOT NULL CHECK(placement IN ('home','tools','result')),
  brand TEXT NOT NULL,
  headline TEXT NOT NULL,
  description TEXT NOT NULL,
  cta TEXT NOT NULL,
  url TEXT NOT NULL,
  enabled INTEGER NOT NULL CHECK(enabled IN (0,1)),
  created INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS admin_audit (
  id INTEGER PRIMARY KEY,
  actor_id TEXT REFERENCES users(id) ON DELETE SET NULL,
  action TEXT NOT NULL,
  subject TEXT NOT NULL,
  created INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS rate_limits (
  bucket TEXT NOT NULL,
  window_start INTEGER NOT NULL,
  requests INTEGER NOT NULL,
  PRIMARY KEY (bucket, window_start)
);
