export async function validate_category_attributes(
	categoryPath: string | null | undefined,
	attributes: Record<string, any> | null | undefined,
	supabase: any
): Promise<void> {
	if (!categoryPath) {
		throw new Error('Category path is required');
	}
	
	if (attributes === null || attributes === undefined) {
		throw new Error('Attributes are required');
	}
	
	const { data, error } = await supabase
		.from('taxonomy_categories')
		.select('category_path, attributes')
		.eq('category_path', categoryPath)
		.single();
	
	if (error || !data) {
		throw new Error(`Invalid category path: ${categoryPath}`);
	}
	
	if (Object.keys(attributes).length === 0) {
		return;
	}
	
	const validAttributesList = data.attributes;
	
	for (const attrKey of Object.keys(attributes)) {
		if (!validAttributesList.includes(attrKey)) {
			throw new Error(`Invalid attribute ${attrKey} for ${categoryPath}. Valid attributes are: ${validAttributesList.join(', ')}`);
		}
	}
}

export async function validate_attribute_values(
	attributes: Record<string, any>,
	supabase: any
): Promise<void> {
	if (!attributes || Object.keys(attributes).length === 0) {
		return;
	}
	
	const attributeKeys = Object.keys(attributes);
	
	const { data, error } = await supabase
		.from('taxonomy_attributes')
		.select('attribute_id, values')
		.in('attribute_id', attributeKeys);
	
	if (error) {
		throw new Error(`Failed to fetch attribute definitions: ${error.message}`);
	}
	
	for (const attrKey of attributeKeys) {
		const attrDef = data.find((d: any) => d.attribute_id === attrKey);
		
		if (!attrDef) {
			throw new Error(`Attribute definition not found for: ${attrKey}`);
		}
		
		const valueId = attributes[attrKey];
		const validValues = attrDef.values || [];
		const validValueIds = validValues.map((v: any) => v.value_id);
		
		if (!validValueIds.includes(valueId)) {
			const validValueNames = validValues.map((v: any) => `${v.name} (${v.value_id})`).join(', ');
			throw new Error(`Invalid value ${valueId} for attribute ${attrKey}. Valid values are: ${validValueNames}`);
		}
	}
}

