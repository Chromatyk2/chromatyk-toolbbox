CREATE TABLE IF NOT EXISTS toolbox_blindtests (
  id TEXT PRIMARY KEY NOT NULL,
  payload TEXT NOT NULL CHECK (json_valid(payload)),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_toolbox_blindtests_created_at ON toolbox_blindtests(created_at DESC);

CREATE TABLE IF NOT EXISTS toolbox_dartgames (
  id TEXT PRIMARY KEY NOT NULL,
  payload TEXT NOT NULL CHECK (json_valid(payload)),
  created_at INTEGER NOT NULL,
  updated_at INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS idx_toolbox_dartgames_created_at ON toolbox_dartgames(created_at DESC);
