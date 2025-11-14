CREATE OR REPLACE FUNCTION public.list_attributes(p_category_path text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
AS $function$
DECLARE
	v_attributes text[];
	v_result jsonb;
BEGIN
	SELECT attributes
	INTO v_attributes
	FROM taxonomy_categories
	WHERE category_path = p_category_path::ltree;
	
	IF v_attributes IS NULL OR array_length(v_attributes, 1) IS NULL THEN
		RETURN '[]'::jsonb;
	END IF;
	
	SELECT jsonb_agg(
		jsonb_build_object(
			'attribute_id', ta.attribute_id,
			'attribute_name', ta.attribute_name,
			'values', ta.values
		)
	)
	INTO v_result
	FROM taxonomy_attributes ta
	WHERE ta.attribute_id = ANY(v_attributes);
	
	RETURN COALESCE(v_result, '[]'::jsonb);
END;
$function$
;

