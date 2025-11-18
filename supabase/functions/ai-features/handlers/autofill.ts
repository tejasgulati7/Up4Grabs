import { JSON_HEADERS } from '../../utils/constants.ts';
import { GoogleGenerativeAI } from "@google/generative-ai";
import { SYSTEM_PROMPT } from './prompt.ts';
import { supabase } from '../../utils/supabase.ts';

export async function handleAutofill(req: Request, userId: string): Promise<Response> {
	if (req.method === 'GET') {
		try {
			const url = new URL(req.url);
			const imageUrl = url.searchParams.get('url');

			if (!imageUrl) {
				return new Response(JSON.stringify({
					error: 'URL query parameter is required'
				}), {
					status: 400,
					headers: JSON_HEADERS
				});
			}

			const result = await geminiAutofill(imageUrl);

			return new Response(JSON.stringify(result), {
				status: 200,
				headers: JSON_HEADERS
			});
		} catch (error) {
			return new Response(JSON.stringify({
				error: error.message
			}), {
				status: 500,
				headers: JSON_HEADERS
			});
		}
	}

	return new Response('Method Not Allowed', {
		status: 405
	});
}

async function geminiAutofill(imageUrl: string): Promise<any> {
	const imageResponse = await fetch(imageUrl);
	const imageArrayBuffer = await imageResponse.arrayBuffer();
	const uint8Array = new Uint8Array(imageArrayBuffer);
	const base64Image = btoa(
		uint8Array.reduce((data, byte) => data + String.fromCharCode(byte), '')
	);

	const url = new URL(imageUrl);
	const pathname = url.pathname.toLowerCase();
	const extension = pathname.split(".").pop();

	const mimeTypes: Record<string, string> = {
		jpg: "image/jpeg",
		jpeg: "image/jpeg",
		png: "image/png",
		gif: "image/gif",
		webp: "image/webp",
	};

	const mimeType = mimeTypes[extension || ""] || "image/jpeg";

	const { data: categoriesData, error: categoriesError } = await supabase.rpc('list_category_children', {
		p_category_path: null
	});

	if (categoriesError) {
		throw new Error(`Failed to fetch categories: ${categoriesError.message}`);
	}

	const categoryOptions: string[] = [];
	if (categoriesData) {
		const categoryLines = categoriesData.split('\n').filter(line => line.trim());
		for (const line of categoryLines) {
			if (line.includes(' - ')) {
				categoryOptions.push(line.trim());
			}
		}
	}

	const genAI = new GoogleGenerativeAI(Deno.env.get("GEMINI_API_KEY") ?? "");
	const model = genAI.getGenerativeModel({
		model: "gemini-2.5-flash",
		generationConfig: {
			responseMimeType: "application/json",
		},
	});

	const systemPrompt = SYSTEM_PROMPT;

	const chat = model.startChat({
		generationConfig: {
			responseMimeType: "application/json",
			responseSchema: {
				type: "object",
				properties: {
					title: {
						type: "string",
						description: "The title of the listing",
					},
					description: {
						type: "string",
						description: "A description of the listing",
					},
					category: {
						type: "string",
						enum: categoryOptions,
						description: "The category code and category of the item",
					},
					condition: {
						type: "string",
						enum: ["New", "Like New", "Good", "Fair", "Poor"],
						description: "The condition of the product",
					},
				},
				required: ["title", "description", "category", "condition"],
			},
		},
	});

	const firstResult = await chat.sendMessage([
		{
			inlineData: {
				mimeType: mimeType,
				data: base64Image,
			},
		},
		systemPrompt,
	]);

	const firstResponse = firstResult.response;
	const firstText = firstResponse.text();
	const firstParsed = JSON.parse(firstText);

	const categoryPath = firstParsed.category.split(' - ')[0];

	const { data: subcategoriesData, error: subcategoriesError } = await supabase.rpc('list_category_children', {
		p_category_path: categoryPath
	});

	if (subcategoriesError) {
		throw new Error(`Failed to fetch subcategories: ${subcategoriesError.message}`);
	}

	const subcategoryOptions: string[] = [];
	if (subcategoriesData) {
		const subcategoryLines = subcategoriesData.split('\n').filter(line => line.trim());
		for (const line of subcategoryLines) {
			if (line.includes(' - ')) {
				subcategoryOptions.push(line.trim());
			}
		}
	}

	const categoryName = firstParsed.category.split(' - ')[1] || categoryPath;

	let finalCategory = firstParsed.category;
	let finalCategoryPath = categoryPath;
	let subcategoryText = '';
	let subsubcategoryText = '';
	let subcategoryParsed: any = null;
	let subsubcategoryOptions: string[] = [];

	if (subcategoryOptions.length > 0) {
		const secondModel = genAI.getGenerativeModel({
			model: "gemini-2.5-flash",
			generationConfig: {
				responseMimeType: "application/json",
				responseSchema: {
					type: "object",
					properties: {
						subcategory: {
							type: "string",
							enum: subcategoryOptions,
							description: `The subcategory of "${categoryName}" that the item matches`,
						},
					},
					required: ["subcategory"],
				},
			},
		});

		const subcategoryChat = secondModel.startChat({
			history: [
				{
					role: "user",
					parts: [
						{
							inlineData: {
								mimeType: mimeType,
								data: base64Image,
							},
						},
						{ text: systemPrompt },
					],
				},
				{
					role: "model",
					parts: [{ text: firstText }],
				},
			],
		});

		const subcategoryResult = await subcategoryChat.sendMessage(
			`The item belongs to the category "${firstParsed.category}". Select the specific subcategory that matches this item from the following options: ${subcategoryOptions.join(', ')}`
		);

		const subcategoryResponse = subcategoryResult.response;
		subcategoryText = subcategoryResponse.text();
		subcategoryParsed = JSON.parse(subcategoryText);

		if (subcategoryParsed.subcategory) {
			finalCategory = subcategoryParsed.subcategory;
			const subcategoryPath = subcategoryParsed.subcategory.split(' - ')[0];

			const { data: subsubcategoriesData, error: subsubcategoriesError } = await supabase.rpc('list_category_children', {
				p_category_path: subcategoryPath
			});

			if (subsubcategoriesError) {
				throw new Error(`Failed to fetch subsubcategories: ${subsubcategoriesError.message}`);
			}

			subsubcategoryOptions = [];
			if (subsubcategoriesData) {
				const subsubcategoryLines = subsubcategoriesData.split('\n').filter(line => line.trim());
				for (const line of subsubcategoryLines) {
					if (line.includes(' - ')) {
						subsubcategoryOptions.push(line.trim());
					}
				}
			}

			const subcategoryName = subcategoryParsed.subcategory.split(' - ')[1] || subcategoryPath;

			if (subsubcategoryOptions.length > 0) {
				const thirdModel = genAI.getGenerativeModel({
					model: "gemini-2.5-flash",
					generationConfig: {
						responseMimeType: "application/json",
						responseSchema: {
							type: "object",
							properties: {
								subsubcategory: {
									type: "string",
									enum: subsubcategoryOptions,
									description: `The subsubcategory of "${subcategoryName}" that the item matches`,
								},
							},
							required: ["subsubcategory"],
						},
					},
				});

				const subsubcategoryChat = thirdModel.startChat({
					history: [
						{
							role: "user",
							parts: [
								{
									inlineData: {
										mimeType: mimeType,
										data: base64Image,
									},
								},
								{ text: systemPrompt },
							],
						},
						{
							role: "model",
							parts: [{ text: firstText }],
						},
						{
							role: "user",
							parts: [{ text: `The item belongs to the category "${firstParsed.category}". Select the specific subcategory that matches this item from the following options: ${subcategoryOptions.join(', ')}` }],
						},
						{
							role: "model",
							parts: [{ text: subcategoryText }],
						},
					],
				});

				const subsubcategoryResult = await subsubcategoryChat.sendMessage(
					`The item belongs to the subcategory "${subcategoryParsed.subcategory}". Select the specific subsubcategory that matches this item from the following options: ${subsubcategoryOptions.join(', ')}`
				);

				const subsubcategoryResponse = subsubcategoryResult.response;
				subsubcategoryText = subsubcategoryResponse.text();
				const subsubcategoryParsed = JSON.parse(subsubcategoryText);

				if (subsubcategoryParsed.subsubcategory) {
					finalCategory = subsubcategoryParsed.subsubcategory;
					finalCategoryPath = subsubcategoryParsed.subsubcategory.split(' - ')[0];
				} else {
					finalCategoryPath = subcategoryPath;
				}
			} else {
				finalCategoryPath = subcategoryPath;
			}
		}
	}

	const { data: attributesData, error: attributesError } = await supabase.rpc('list_attributes', {
		p_category_path: finalCategoryPath
	});

	if (attributesError) {
		throw new Error(`Failed to fetch attributes: ${attributesError.message}`);
	}

	let attributesDict: Record<string, string> = {};

	if (attributesData && Array.isArray(attributesData) && attributesData.length > 0) {
		const attributesSchemaProperties: Record<string, any> = {};
		const attributesRequired: string[] = [];

		for (const attr of attributesData) {
			const attributeKey = `${attr.attribute_id} - ${attr.attribute_name}`;
			const valueOptions: string[] = [];

			if (attr.values && Array.isArray(attr.values)) {
				for (const value of attr.values) {
					valueOptions.push(`${value.value_id} - ${value.name}`);
				}
			}

			if (valueOptions.length > 0) {
				attributesSchemaProperties[attributeKey] = {
					type: "string",
					enum: valueOptions,
					description: `Select the value for ${attr.attribute_name}`,
				};
				attributesRequired.push(attributeKey);
			}
		}

		if (Object.keys(attributesSchemaProperties).length > 0) {
			const fourthModel = genAI.getGenerativeModel({
				model: "gemini-2.5-flash",
				generationConfig: {
					responseMimeType: "application/json",
					responseSchema: {
						type: "object",
						properties: attributesSchemaProperties,
						required: attributesRequired,
					},
				},
			});

			let historyMessages: any[] = [
				{
					role: "user",
					parts: [
						{
							inlineData: {
								mimeType: mimeType,
								data: base64Image,
							},
						},
						{ text: systemPrompt },
					],
				},
				{
					role: "model",
					parts: [{ text: firstText }],
				},
			];

			if (subcategoryText && subcategoryParsed && subcategoryParsed.subcategory) {
				historyMessages.push({
					role: "user",
					parts: [{ text: `The item belongs to the category "${firstParsed.category}". Select the specific subcategory that matches this item from the following options: ${subcategoryOptions.join(', ')}` }],
				});
				historyMessages.push({
					role: "model",
					parts: [{ text: subcategoryText }],
				});

				if (subsubcategoryText) {
					historyMessages.push({
						role: "user",
						parts: [{ text: `The item belongs to the subcategory "${subcategoryParsed.subcategory}". Select the specific subsubcategory that matches this item from the following options: ${subsubcategoryOptions.join(', ')}` }],
					});
					historyMessages.push({
						role: "model",
						parts: [{ text: subsubcategoryText }],
					});
				}
			}

			const attributesChat = fourthModel.startChat({
				history: historyMessages,
			});

			const attributesPrompt = `Now select the appropriate values for each attribute of this item. The item belongs to category "${finalCategory}".`;
			const attributesResult = await attributesChat.sendMessage(attributesPrompt);

			const attributesResponse = attributesResult.response;
			const attributesText = attributesResponse.text();
			const attributesParsed = JSON.parse(attributesText);

			const transformedAttributes: Record<string, string> = {};
			for (const [key, value] of Object.entries(attributesParsed)) {
				const attributeId = key.split(' - ')[0];
				const valueId = typeof value === 'string' ? value.split(' - ')[0] : String(value);
				transformedAttributes[attributeId] = valueId;
			}
			attributesDict = transformedAttributes;
		}
	}

	return {
		...firstParsed,
		category: finalCategory.split(' - ')[0],
		attributes: attributesDict,
	};
}
