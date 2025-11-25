// Cache for city -> country lookups to avoid repeated API calls
const cityCountryCache = new Map<string, string>();

/**
 * Get country code from city name using Nominatim API
 * @param city - City name from user metadata
 * @returns ISO 3166-1 alpha-2 country code or null if not found
 */
export async function getCountryFromCity(
  city: string | null | undefined
): Promise<string | null> {
  if (!city) return null;

  const normalizedCity = city.trim();
  if (!normalizedCity) return null;

  // Check cache first
  if (cityCountryCache.has(normalizedCity.toLowerCase())) {
    return cityCountryCache.get(normalizedCity.toLowerCase()) || null;
  }

  try {
    // Use Nominatim to geocode the city
    const response = await fetch(
      `https://nominatim.openstreetmap.org/search?` +
      new URLSearchParams({
        q: normalizedCity,
        format: "json",
        limit: "1",
        addressdetails: "1",
      })
    );

    if (!response.ok) {
      console.error("Failed to fetch country for city:", normalizedCity);
      return null;
    }

    const data = await response.json();

    if (data && data.length > 0 && data[0].address?.country_code) {
      const countryCode = data[0].address.country_code.toLowerCase();
      // Cache the result
      cityCountryCache.set(normalizedCity.toLowerCase(), countryCode);
      return countryCode;
    }

    return null;
  } catch (error) {
    console.error("Error fetching country for city:", error);
    return null;
  }
}

/**
 * Get country code from user session data
 * @param user - User object from Supabase auth
 * @returns Promise with ISO 3166-1 alpha-2 country code, defaults to 'us' if not found
 */
export async function getCountryFromUser(user: any): Promise<string> {
  const city = user?.user_metadata?.city;
  const countryCode = await getCountryFromCity(city);

  // Default to 'us' if we can't determine the country
  return countryCode || "us";
}

