import { validate_category_attributes, validate_attribute_values } from './validation.ts';

export class GeoPoint {
	type: 'Point' = 'Point';
	coordinates: [number, number];

	constructor(longitude: number, latitude: number) {
		this.coordinates = [longitude, latitude];
	}

	static fromWKB(hexString: string): GeoPoint | null {
		if (!hexString || typeof hexString !== 'string') {
			return null;
		}

		const buffer = new Uint8Array(hexString.match(/.{1,2}/g)!.map(byte => parseInt(byte, 16)));
		const view = new DataView(buffer.buffer);

		const byteOrder = view.getUint8(0);
		const littleEndian = byteOrder === 1;

		const lng = view.getFloat64(9, littleEndian);
		const lat = view.getFloat64(17, littleEndian);

		return new GeoPoint(lng, lat);
	}

	static fromJSON(data: any): GeoPoint | null {
		if (!data || data.type !== 'Point' || !Array.isArray(data.coordinates)) {
			return null;
		}
		return new GeoPoint(data.coordinates[0], data.coordinates[1]);
	}

	toWKT(): string {
		return `SRID=4326;POINT(${this.coordinates[0]} ${this.coordinates[1]})`;
	}
}

export class WatchlistEntry {
	id: string;
	user_id: string;
	keyword: string | null;
	category_path: string | null;
	attributes: Record<string, any> | null;
	center: GeoPoint | null;
	radius_km: number;
	matched_listing_ids: string[];
	created_at: string;

	constructor(data: any) {
		this.id = data.id;
		this.user_id = data.user_id;
		this.keyword = data.keyword ?? null;
		this.category_path = data.category_path ?? null;
		this.attributes = data.attributes ?? null;
		this.center = data.center ? GeoPoint.fromWKB(data.center) : null;
		this.radius_km = data.radius_km;
		this.matched_listing_ids = data.matched_listing_ids ?? [];
		this.created_at = data.created_at;
	}

	static async from_id(watchlistId: string, supabase: any): Promise<WatchlistEntry> {
		const { data, error } = await supabase
			.from('watchlist_entries')
			.select('*')
			.eq('id', watchlistId)
			.single();

		if (error || !data) {
			throw new Error(`Watchlist entry with id ${watchlistId} not found`);
		}

		return new WatchlistEntry(data);
	}

	static async from_user_id(userId: string, supabase: any): Promise<WatchlistEntry[]> {
		const { data, error } = await supabase
			.from('watchlist_entries')
			.select('*')
			.eq('user_id', userId);

		if (error) {
			throw new Error(error.message);
		}

		return data.map((entry: any) => new WatchlistEntry(entry));
	}

	static async create(requestData: any, userId: string, supabase: any): Promise<string> {
		if (!requestData.keyword) {
			throw new Error('Keyword is required');
		}
		await validate_category_attributes(requestData.category_path, requestData.attributes, supabase);
		await validate_attribute_values(requestData.attributes, supabase);

		const entry = Object.create(WatchlistEntry.prototype);
		entry.user_id = userId;
		entry.keyword = requestData.keyword;
		entry.category_path = requestData.category_path;
		entry.attributes = requestData.attributes;

		if (requestData.lat !== undefined && requestData.lng !== undefined) {
			entry.center = new GeoPoint(requestData.lng, requestData.lat);
		} else {
			entry.center = undefined;
		}

		entry.radius_km = requestData.radius_km;

		const { data, error } = await supabase
			.from('watchlist_entries')
			.insert([entry.toPayload()])
			.select('id')
			.single();

		if (error) {
			throw new Error(error.message);
		}

		const watchlistId = data.id;

		supabase.rpc('get_matched_listings', {
			p_watchlist_id: watchlistId,
			p_user_id: userId
		}).then(() => {
			console.log(`Matched listings populated for watchlist ${watchlistId}`);
		}).catch((error: any) => {
			console.error(`Failed to populate matched listings for watchlist ${watchlistId}:`, error);
		});

		return watchlistId;
	}

	async get_matched_items(supabase: any): Promise<any[]> {
		if (this.matched_listing_ids.length === 0) {
			return [];
		}

		const { data: listings, error } = await supabase
			.from('Listing')
			.select('*')
			.in('id', this.matched_listing_ids);

		if (error) {
			throw new Error(error.message);
		}

		return listings || [];
	}

	async update(requestData: any, userId: string, supabase: any): Promise<void> {
		if (this.user_id !== userId) {
			throw new Error('Unauthorized: You can only update your own watchlist entries');
		}

		if (requestData.keyword === undefined) {
			throw new Error('Keyword is required');
		}
		if (requestData.category_path === undefined) {
			throw new Error('Category path is required');
		}
		if (requestData.attributes === undefined) {
			throw new Error('Attributes are required');
		}
		if (requestData.radius_km === undefined) {
			throw new Error('Radius is required');
		}
		if (requestData.lat === undefined || requestData.lng === undefined) {
			throw new Error('Latitude and longitude are required');
		}

		await validate_category_attributes(requestData.category_path, requestData.attributes, supabase);
		await validate_attribute_values(requestData.attributes, supabase);

		this.keyword = requestData.keyword;
		this.category_path = requestData.category_path;
		this.attributes = requestData.attributes;
		this.radius_km = requestData.radius_km;
		this.center = new GeoPoint(requestData.lng, requestData.lat);
		this.matched_listing_ids = [];

		const updatePayload = this.toPayload();
		updatePayload.matched_listing_ids = [];

		const { error } = await supabase
			.from('watchlist_entries')
			.update(updatePayload)
			.eq('id', this.id);

		if (error) {
			throw new Error(error.message);
		}

		supabase.rpc('get_matched_listings', {
			p_watchlist_id: this.id,
			p_user_id: userId
		}).then(() => {
			console.log(`Matched listings repopulated for watchlist ${this.id}`);
		}).catch((error: any) => {
			console.error(`Failed to repopulate matched listings for watchlist ${this.id}:`, error);
		});
	}

	async delete(userId: string, supabase: any): Promise<void> {
		if (this.user_id !== userId) {
			throw new Error('Unauthorized: You can only delete your own watchlist entries');
		}

		const { error } = await supabase
			.from('watchlist_entries')
			.delete()
			.eq('id', this.id);

		if (error) {
			throw new Error(error.message);
		}
	}

	toPayload(): Record<string, any> {
		return {
			user_id: this.user_id,
			keyword: this.keyword,
			category_path: this.category_path,
			attributes: this.attributes,
			center: this.center ? this.center.toWKT() : undefined,
			radius_km: this.radius_km
		};
	}
}

export function haversineDistance(p1, p2) {
	const R = 6371;
	const toRad = (deg) => deg * Math.PI / 180;
	const extract = (p) => {
		if (!p) return { lat: NaN, lng: NaN };
		if (typeof p.lat === 'number' && typeof p.lng === 'number') {
			return { lat: p.lat, lng: p.lng };
		}
		if (Array.isArray(p.coordinates) && p.coordinates.length >= 2) {
			return { lat: p.coordinates[1], lng: p.coordinates[0] };
		}
		return { lat: NaN, lng: NaN };
	};
	const a1 = extract(p1);
	const a2 = extract(p2);
	if (!Number.isFinite(a1.lat) || !Number.isFinite(a1.lng) || !Number.isFinite(a2.lat) || !Number.isFinite(a2.lng)) {
		return NaN;
	}
	const dLat = toRad(a2.lat - a1.lat);
	const dLng = toRad(a2.lng - a1.lng);
	const AA = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a1.lat)) * Math.cos(toRad(a2.lat)) * Math.sin(dLng / 2) ** 2;
	const c = 2 * Math.atan2(Math.sqrt(AA), Math.sqrt(1 - AA));
	return R * c;
}
