CREATE OR REPLACE FUNCTION public.get_matched_listings(p_watchlist_id uuid, p_user_id uuid)
 RETURNS TABLE(id uuid, "ownerId" uuid, title text, description text, status character varying, "createdAt" timestamp with time zone, condition text, "publicCenter" tiger.geography, "preciseLocation" tiger.geography, "photoUrls" jsonb, "expiresAt" timestamp with time zone, attributes jsonb, "categoryPath" ltree)
 LANGUAGE plpgsql
 SECURITY DEFINER
AS $function$
DECLARE
	v_category_path ltree;
	v_attributes jsonb;
	v_center tiger.geography;
	v_radius_km float;
BEGIN
	SELECT 
		we.category_path,
		we.attributes,
		we.center,
		we.radius_km
	INTO 
		v_category_path,
		v_attributes,
		v_center,
		v_radius_km
	FROM watchlist_entries we
	WHERE we.id = p_watchlist_id AND we.user_id = p_user_id;
	
	IF NOT FOUND THEN
		RAISE EXCEPTION 'Watchlist entry not found';
	END IF;
	
	RETURN QUERY
	WITH matched_listings AS (
		SELECT 
			l.id,
			l."ownerId",
			l.title,
			l.description,
			l.status,
			l."createdAt",
			l.condition,
			l."publicCenter",
			l."preciseLocation",
			l."photoUrls",
			l."expiresAt",
			l.attributes,
			l."categoryPath"
		FROM "Listing" l
		WHERE 
			l."ownerId" != p_user_id
			AND l.status = 'available'
			AND (v_category_path IS NULL OR l."categoryPath" = v_category_path OR l."categoryPath" <@ v_category_path)
			AND (
				v_attributes IS NULL 
				OR v_attributes = '{}'::jsonb 
				OR l.attributes @> v_attributes
			)
			AND (
				v_center IS NULL 
				OR v_radius_km IS NULL 
				OR l."preciseLocation" IS NULL
				OR tiger.ST_DWithin(
					l."preciseLocation",
					v_center,
					v_radius_km * 1000
				)
			)
	),
	update_watchlist AS (
		UPDATE watchlist_entries
		SET matched_listing_ids = (SELECT array_agg(ml.id) FROM matched_listings ml)
		WHERE watchlist_entries.id = p_watchlist_id
		RETURNING watchlist_entries.id
	)
	SELECT * FROM matched_listings;
END;
$function$;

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
$function$;

