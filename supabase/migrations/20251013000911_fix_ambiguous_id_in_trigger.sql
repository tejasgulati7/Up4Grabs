CREATE OR REPLACE FUNCTION update_watchlist_matches_on_listing_insert()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
	WITH matching_watchlists AS (
		UPDATE watchlist_entries
		SET matched_listing_ids = array_append(matched_listing_ids, NEW.id)
		WHERE
			NEW.status = 'available'
			AND (
				watchlist_entries.category_path IS NULL 
				OR watchlist_entries.category_path = NEW."categoryPath" 
				OR NEW."categoryPath" <@ watchlist_entries.category_path
			)
			AND (
				watchlist_entries.attributes IS NULL 
				OR watchlist_entries.attributes = '{}'::jsonb 
				OR NEW.attributes @> watchlist_entries.attributes
			)
			AND (
				watchlist_entries.center IS NULL 
				OR watchlist_entries.radius_km IS NULL 
				OR NEW."preciseLocation" IS NULL
				OR tiger.ST_DWithin(
					NEW."preciseLocation",
					watchlist_entries.center,
					watchlist_entries.radius_km * 1000
				)
			)
			AND NOT (NEW.id = ANY(watchlist_entries.matched_listing_ids))
		RETURNING id, user_id
	)
	INSERT INTO watchlist_notifications (user_id, watchlist_id, listing_id, listing_name)
	SELECT DISTINCT ON (matching_watchlists.user_id)
		matching_watchlists.user_id,
		matching_watchlists.id,
		NEW.id,
		NEW.title
	FROM matching_watchlists
	ORDER BY matching_watchlists.user_id, matching_watchlists.id;
	
	RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_update_watchlist_on_listing_insert ON "Listing";

CREATE TRIGGER trigger_update_watchlist_on_listing_insert
AFTER INSERT ON "Listing"
FOR EACH ROW
EXECUTE FUNCTION update_watchlist_matches_on_listing_insert();
