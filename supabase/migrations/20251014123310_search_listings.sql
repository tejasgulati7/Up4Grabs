-- search_listings: keyword + category filter over Listing
DROP FUNCTION IF EXISTS search_listings(text, text, integer, integer);

CREATE OR REPLACE FUNCTION search_listings(
	p_keyword text,
	p_category_path text,
	p_limit integer DEFAULT 20,
	p_offset integer DEFAULT 0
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
LANGUAGE sql
STABLE
AS $$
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
    l.status = 'available'
    AND (
      p_category_path IS NULL
      OR p_category_path = ''
      OR l."categoryPath" = p_category_path::ltree
      OR l."categoryPath" <@ p_category_path::ltree
    )
    AND (
      p_keyword IS NULL
      OR p_keyword = ''
      OR l.title ILIKE ('%' || p_keyword || '%')
      OR l.description ILIKE ('%' || p_keyword || '%')
    )
  ORDER BY l."createdAt" DESC
  LIMIT GREATEST(p_limit, 1)
  OFFSET GREATEST(p_offset, 0);
$$;



