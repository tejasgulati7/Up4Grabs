export const parseWKB = (
  hexString: string
): { latitude: number; longitude: number } | null => {
  if (!hexString || typeof hexString !== "string")
  {
    return null;
  }

  try
  {
    const buffer = new Uint8Array(
      hexString.match(/.{1,2}/g)!.map((byte) => parseInt(byte, 16))
    );
    const view = new DataView(buffer.buffer);

    const byteOrder = view.getUint8(0);
    const littleEndian = byteOrder === 1;

    const lng = view.getFloat64(9, littleEndian);
    const lat = view.getFloat64(17, littleEndian);

    return { latitude: lat, longitude: lng };
  } catch (error)
  {
    console.error("Error parsing WKB:", error);
    return null;
  }
};

export const calculateDistance = (
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number => {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
    Math.cos((lat2 * Math.PI) / 180) *
    Math.sin(dLon / 2) *
    Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
};

export const getDistance = (
  publicCenter: string,
  userLocation: { latitude: number; longitude: number } | null
): string | undefined => {
  if (!userLocation) return undefined;

  const listingCoords = parseWKB(publicCenter);
  if (!listingCoords) return undefined;

  const distance = calculateDistance(
    userLocation.latitude,
    userLocation.longitude,
    listingCoords.latitude,
    listingCoords.longitude
  );

  if (distance < 0.1) return "< 0.1 km away";
  return `${distance.toFixed(1)} km away`;
};

export const getTimeAgo = (dateString: string) => {
  const date = new Date(dateString);
  const now = new Date();
  const diffInHours = Math.floor(
    (now.getTime() - date.getTime()) / (1000 * 60 * 60)
  );

  if (diffInHours < 1) return "Just now";
  if (diffInHours < 24) return `${diffInHours} hours ago`;
  const diffInDays = Math.floor(diffInHours / 24);
  return `${diffInDays} days ago`;
};

export default { parseWKB, calculateDistance, getDistance, getTimeAgo };