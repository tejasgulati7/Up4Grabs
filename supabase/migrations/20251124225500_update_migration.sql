-- Drop the old watchlist_notifications table
DROP TABLE IF EXISTS public.watchlist_notifications CASCADE;

-- Create new notifications table
CREATE TABLE public.notifications (
    notification_id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES public."User"(id) ON DELETE CASCADE,
    text text NOT NULL,
    created_at timestamp with time zone DEFAULT now() NOT NULL
);

-- Enable RLS on notifications table
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;

-- Create index on user_id for faster queries
CREATE INDEX idx_notifications_user_id ON public.notifications USING btree (user_id);

-- Create index on created_at for sorting
CREATE INDEX idx_notifications_created_at ON public.notifications USING btree (created_at DESC);

-- Update the trigger function to use the new notifications table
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
	)
	INSERT INTO notifications (user_id, text)
	SELECT
		user_id,
		'A new item was posted that matches your watchlist!' || E'\n\n' || 'Item name: ' || NEW.title
	FROM matching_watchlists;
	
	RETURN NEW;
END;
$function$;

