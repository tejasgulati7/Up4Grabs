export class GeoPoint {
  coordinates;
  constructor(lng, lat){
      this.coordinates = [
          lng,
          lat
      ];
  }
  toWKT() {
      return `SRID=4326;POINT(${this.coordinates[0]} ${this.coordinates[1]})`;
  }
  static fromWKB(hex) {
      if (!hex || typeof hex !== "string") return null;
      const bytes = new Uint8Array(hex.match(/.{1,2}/g).map((b)=>parseInt(b, 16)));
      const view = new DataView(bytes.buffer);
      const littleEndian = bytes[0] === 1;
      const lng = view.getFloat64(9, littleEndian);
      const lat = view.getFloat64(17, littleEndian);
      return new GeoPoint(lng, lat);
  }
  get lng() {
      return this.coordinates[0];
  }
  get lat() {
      return this.coordinates[1];
  }
}
export function haversineDistance(p1, p2) {
    const R = 6371;
    const toRad = (deg)=>deg * Math.PI / 180;
    const dLat = toRad(p2.lat - p1.lat);
    const dLng = toRad(p2.lng - p1.lng);
    const a = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(p1.lat)) * Math.cos(toRad(p2.lat)) * Math.sin(dLng / 2) ** 2;
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c;
}
