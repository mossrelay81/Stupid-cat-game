CREATE TABLE IF NOT EXISTS riley_public_scores (
  owner TEXT NOT NULL,
  nickname_key TEXT NOT NULL,
  nickname TEXT NOT NULL,
  duration_ms INTEGER NOT NULL CHECK (duration_ms >= 1000 AND duration_ms <= 86400000 AND duration_ms % 100 = 0),
  updated_at INTEGER NOT NULL,
  PRIMARY KEY (owner, nickname_key)
);
--> statement-breakpoint
CREATE INDEX IF NOT EXISTS riley_score_order ON riley_public_scores (duration_ms DESC, updated_at ASC, nickname_key ASC);
