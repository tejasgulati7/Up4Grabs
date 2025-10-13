DROP FUNCTION IF EXISTS get_direct_subcategories(text);

CREATE OR REPLACE FUNCTION get_direct_subcategories(
	p_category_path text
)
RETURNS TABLE (
	category_path ltree,
	category_name text,
	attributes text[]
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
	RETURN QUERY
	SELECT 
		tc.category_path,
		tc.category_name,
		tc.attributes
	FROM taxonomy_categories tc
	WHERE 
		tc.category_path <@ p_category_path::ltree
		AND nlevel(tc.category_path) = nlevel(p_category_path::ltree) + 1;
END;
$$;
