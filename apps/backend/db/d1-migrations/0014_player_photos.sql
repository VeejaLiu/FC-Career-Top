-- Shared public photographs; no account/career identifiers or image blobs.
CREATE TABLE player_photo (
 game_version INTEGER NOT NULL CHECK(game_version IN (24,25,26,27)),
 player_id INTEGER NOT NULL CHECK(player_id>0),
 status TEXT NOT NULL DEFAULT 'pending' CHECK(status IN ('pending','processing','ready','retry','missing')),
 attempts INTEGER NOT NULL DEFAULT 0,
 next_attempt INTEGER NOT NULL DEFAULT 0,
 lease_until INTEGER NOT NULL DEFAULT 0,
 object_key TEXT,
 content_type TEXT,
 revision TEXT,
 byte_size INTEGER NOT NULL DEFAULT 0,
 source_url TEXT,
 last_error TEXT,
 updated_at INTEGER NOT NULL DEFAULT 0,
 PRIMARY KEY(game_version,player_id)
);
CREATE INDEX idx_player_photo_pending ON player_photo(status,next_attempt,lease_until);
CREATE TABLE player_photo_control (
 id INTEGER PRIMARY KEY CHECK(id=1),
 lease_until INTEGER NOT NULL DEFAULT 0,
 lease_owner TEXT,
 last_reconcile INTEGER NOT NULL DEFAULT 0,
 writes_day INTEGER NOT NULL DEFAULT 0,
 daily_writes INTEGER NOT NULL DEFAULT 0
);
INSERT INTO player_photo_control(id) VALUES (1);
