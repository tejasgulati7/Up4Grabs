DROP FUNCTION IF EXISTS get_matched_listings(uuid, uuid);

CREATE OR REPLACE FUNCTION get_matched_listings(
	p_watchlist_id uuid,
	p_user_id uuid
)
RETURNS TABLE (
	id uuid,
	"ownerId" uuid,
	title text,
	description text,
	status varchar,
	"createdAt" timestamp with time zone,
	condition text,
	"publicCenter" tiger.geography,
	"preciseLocation" tiger.geography,
	"photoUrls" jsonb,
	"expiresAt" timestamp with time zone,
	attributes jsonb,
	"categoryPath" ltree
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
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
		-- first check listing is available
		l.status = 'available'
		-- then check listing category is equal or a descendant of the watchlist category
		AND (v_category_path IS NULL OR l."categoryPath" = v_category_path OR l."categoryPath" <@ v_category_path)
		-- then check watchlist attributes equal to or subset of listing attributes
		AND (
			v_attributes IS NULL 
			OR v_attributes = '{}'::jsonb 
			OR l.attributes @> v_attributes
		)
		-- then check listing location within watchlist radius
		AND (
			v_center IS NULL 
			OR v_radius_km IS NULL 
			OR l."preciseLocation" IS NULL
			OR tiger.ST_DWithin(
				l."preciseLocation",
				v_center,
				v_radius_km * 1000
			)
		);
END;
$$;
