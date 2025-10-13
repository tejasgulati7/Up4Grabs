ALTER TABLE watchlist_notifications
DROP CONSTRAINT IF EXISTS watchlist_notifications_watchlist_id_fkey;

ALTER TABLE watchlist_notifications
DROP COLUMN watchlist_id;

ALTER TABLE watchlist_notifications
ADD COLUMN watchlist_ids uuid[] NOT NULL DEFAULT '{}';
