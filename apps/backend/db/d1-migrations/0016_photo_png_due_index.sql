-- Ready WebPs must not be scanned by the legacy-PNG migration branch.
CREATE INDEX idx_photo_png_due ON player_photo(content_type,status,next_attempt)
 WHERE content_type='image/png' AND status='ready';
