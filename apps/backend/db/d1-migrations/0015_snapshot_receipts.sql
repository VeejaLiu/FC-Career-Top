-- Receipts commit atomically with snapshots, making lost-response replay safe.
CREATE TABLE career_snapshot_receipt (
 user_id INTEGER NOT NULL,
 save_id INTEGER NOT NULL,
 snapshot_id TEXT NOT NULL,
 payload_hash TEXT NOT NULL,
 create_time TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY(user_id,save_id,snapshot_id)
);
