DROP FUNCTION IF EXISTS get_direct_subcategories(text);

CREATE OR REPLACE FUNCTION get_direct_subcategories(
	p_category_path text
)
RETURNS TABLE (
	category_path ltree,
	category_name text,
	attributes jsonb
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
	RETURN QUERY
	SELECT 
		tc.category_path,
		tc.category_name,
		COALESCE(
			(
				SELECT jsonb_agg(
					jsonb_build_object(
						'attribute_id', ta.attribute_id,
						'attribute_name', ta.attribute_name
					)
				)
				FROM unnest(tc.attributes) AS attr_id
				LEFT JOIN taxonomy_attributes ta ON ta.attribute_id = attr_id
			),
			'[]'::jsonb
		) AS attributes
	FROM taxonomy_categories tc
	WHERE 
		tc.category_path <@ p_category_path::ltree
		AND nlevel(tc.category_path) = nlevel(p_category_path::ltree) + 1;
END;
$$;
