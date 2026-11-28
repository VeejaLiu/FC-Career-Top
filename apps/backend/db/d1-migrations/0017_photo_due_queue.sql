-- Keep the eligibility and due-time expressions in sync with selectDuePhotoJobs.
CREATE INDEX idx_photo_due_queue ON player_photo(
 CASE WHEN status='ready' THEN 0 ELSE 1 END,
 CASE WHEN status='processing' THEN lease_until ELSE next_attempt END,
 attempts,game_version,player_id
)
WHERE (status IN ('pending','retry','missing','processing') OR (status='ready' AND content_type='image/png'))
 AND COALESCE(last_error,'') NOT IN ('Photo source HTTP 403','Official portrait unavailable HTTP403');
