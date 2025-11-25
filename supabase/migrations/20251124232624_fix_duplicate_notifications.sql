-- Fix the trigger function to create only ONE notification per user,
-- even if multiple watchlist entries match the same listing
CREATE OR REPLACE FUNCTION public.update_watchlist_matches_on_listing_insert()
 RETURNS trigger
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
BEGIN
	WITH matching_watchlists AS (
		UPDATE watchlist_entries
		SET matched_listing_ids = array_append(matched_listing_ids, NEW.id)
		WHERE
			watchlist_entries.user_id != NEW."ownerId"
			AND NEW.status = 'available'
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
	unique_users AS (
		-- Group by user_id to ensure only one notification per user
		SELECT DISTINCT user_id
		FROM matching_watchlists
	)
	INSERT INTO notifications (user_id, text)
	SELECT
		user_id,
		'A new item was posted that matches your watchlist!' || E'\n\n' || 'Item name: ' || NEW.title
	FROM unique_users;
	
	RETURN NEW;
END;
$function$;

