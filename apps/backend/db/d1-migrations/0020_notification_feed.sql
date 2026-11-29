CREATE INDEX idx_notification_feed
ON user_notification(user_id, game_version, save_id, in_game_date DESC, id DESC)
WHERE is_deleted = 0;

CREATE INDEX idx_notification_unread_feed
ON user_notification(user_id, game_version, save_id, in_game_date DESC, id DESC)
WHERE is_deleted = 0 AND is_read = 0;
