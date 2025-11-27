import { useState, useEffect } from 'react';
import * as Location from 'expo-location';
import { Platform } from 'react-native';

export type UserLocation = {
  latitude: number;
  longitude: number;
  city?: string;
} | null;

async function getCityWeb(latitude: number, longitude: number) {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=json`
    );
    const data = await res.json();
    return (
      data?.address?.city ||
      data?.address?.town ||
      data?.address?.village ||
      data?.address?.county ||
      undefined
    );
  } catch (err) {
    console.warn("Nominatim error:", err);
    return undefined;
  }
}

export function useLocation() {
  const [location, setLocation] = useState<UserLocation>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchCity = async (lat: number, lon: number) => {
    // Web → use API
    if (Platform.OS === "web") {
      return await getCityWeb(lat, lon);
    }

    // Native → use Expo reverse geocode
    const geocode = await Location.reverseGeocodeAsync({ latitude: lat, longitude: lon });
    if (geocode.length > 0) {
      const a = geocode[0];
      return (
        a.city ||
        a.district ||
        a.subregion ||
        a.name ||
        a.region ||
        undefined
      );
    }
  };

  const getLocationData = async () => {
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== "granted") {
        setError("Location permission denied");
        return;
      }

      const pos = await Location.getCurrentPositionAsync({});
      const lat = pos.coords.latitude;
      const lon = pos.coords.longitude;

      const city = await fetchCity(lat, lon);

      setLocation({ latitude: lat, longitude: lon, city });
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error getting location");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getLocationData();
  }, []);

  return {
    location,
    loading,
    error,
    refreshLocation: getLocationData,
  };
}

export default useLocation;
