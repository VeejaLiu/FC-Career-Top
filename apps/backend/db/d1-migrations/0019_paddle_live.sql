CREATE TABLE paddle_live_checkout (
    transaction_id TEXT PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES user(id),
    created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX idx_paddle_live_checkout_user ON paddle_live_checkout(user_id, created_at);

CREATE TABLE paddle_live_subscription (
    id TEXT PRIMARY KEY,
    status TEXT NOT NULL,
    period_end TEXT,
    cancel_at TEXT,
    occurred_at TEXT NOT NULL
);
CREATE TABLE paddle_live_transaction (
    id TEXT PRIMARY KEY,
    subscription_id TEXT NOT NULL,
    status TEXT NOT NULL,
    period_end TEXT,
    created_at TEXT NOT NULL,
    occurred_at TEXT NOT NULL
);
CREATE INDEX idx_paddle_live_transaction_subscription
    ON paddle_live_transaction(subscription_id, created_at DESC, occurred_at DESC);
CREATE TABLE paddle_live_refund (
    id TEXT PRIMARY KEY,
    transaction_id TEXT NOT NULL,
    occurred_at TEXT NOT NULL
);
CREATE INDEX idx_paddle_live_refund_transaction ON paddle_live_refund(transaction_id);
CREATE TABLE paddle_live_event (
    id TEXT PRIMARY KEY,
    occurred_at TEXT NOT NULL
);
