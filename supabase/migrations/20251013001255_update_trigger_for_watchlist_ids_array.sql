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
	),
	notifications_to_insert AS (
		SELECT
			user_id,
			array_agg(id) AS watchlist_ids,
			NEW.id AS listing_id,
			NEW.title AS listing_name
		FROM matching_watchlists
		GROUP BY user_id
	)
	INSERT INTO watchlist_notifications (user_id, watchlist_ids, listing_id, listing_name)
	SELECT
		user_id,
		watchlist_ids,
		listing_id,
		listing_name
	FROM notifications_to_insert;
	
	RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS trigger_update_watchlist_on_listing_insert ON "Listing";

CREATE TRIGGER trigger_update_watchlist_on_listing_insert
AFTER INSERT ON "Listing"
FOR EACH ROW
EXECUTE FUNCTION update_watchlist_matches_on_listing_insert();
