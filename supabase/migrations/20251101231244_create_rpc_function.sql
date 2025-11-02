CREATE OR REPLACE FUNCTION public.list_category_children(p_category_path text DEFAULT NULL)
RETURNS text
LANGUAGE plpgsql
SECURITY DEFINER
AS $function$
DECLARE
	v_result text;
BEGIN
	IF p_category_path IS NULL OR p_category_path = '' THEN
		SELECT string_agg(
			tc.category_path::text || ' - ' || COALESCE(tc.category_name, ''),
			E'\n' ORDER BY tc.category_path
		)
		INTO v_result
		FROM taxonomy_categories tc
		WHERE nlevel(tc.category_path) = 1;
	ELSE
		SELECT string_agg(
			tc.category_path::text || ' - ' || COALESCE(tc.category_name, ''),
			E'\n' ORDER BY tc.category_path
		)
		INTO v_result
		FROM taxonomy_categories tc
		WHERE tc.category_path <@ p_category_path::ltree
			AND nlevel(tc.category_path) = nlevel(p_category_path::ltree) + 1;
	END IF;
	
	RETURN COALESCE(v_result, '');
END;
$function$
;

