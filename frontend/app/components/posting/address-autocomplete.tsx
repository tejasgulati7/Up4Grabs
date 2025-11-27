import React, { useState, useEffect, useCallback } from "react";
import {
  StyleSheet,
  View,
  TextInput,
  FlatList,
  Pressable,
  ActivityIndicator,
  useColorScheme,
  Text,
} from "react-native";
import { ThemedText } from "../themed-text";
import { ThemedView } from "../themed-view";

type AddressSuggestion = {
  display_name: string;
  lat: string;
  lon: string;
  place_id: string;
  address?: {
    house_number?: string;
    road?: string;
    neighbourhood?: string;
    suburb?: string;
    city?: string;
    town?: string;
    municipality?: string;
    county?: string;
    state?: string;
    postcode?: string;
    country?: string;
  };
};

type Props = {
  label?: string;
  value?: string;
  onAddressSelect?: (address: string, lat: number, lon: number) => void;
  placeholder?: string;
  disableDarkMode?: boolean;
  countryCode?: string; // ISO 3166-1 alpha-2 country code (e.g., 'us', 'ca', 'gb')
  error?: string | null;
};

export default function AddressAutocomplete({
  label,
  value = "",
  onAddressSelect,
  placeholder = "Enter your address",
  disableDarkMode = false,
  countryCode = "us", // Default to US, but can be overridden
  error,
}: Props) {
  const colorScheme = useColorScheme();
  const isDark = !disableDarkMode && colorScheme === "dark";

  const [inputValue, setInputValue] = useState(value);
  const [suggestions, setSuggestions] = useState<AddressSuggestion[]>([]);
  const [loading, setLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);

  useEffect(() => {
    setInputValue(value);
  }, [value]);

  const formatAddress = (suggestion: AddressSuggestion): string => {
    const addr = suggestion.address;
    if (!addr) return suggestion.display_name;

    const parts: string[] = [];

    // Add street address
    if (addr.house_number && addr.road) {
      parts.push(`${addr.house_number} ${addr.road}`);
    } else if (addr.road) {
      parts.push(addr.road);
    }

    // Add city/town
    const city = addr.city || addr.town || addr.municipality;
    if (city) {
      parts.push(city);
    }

    // Add state/region
    if (addr.state) {
      parts.push(addr.state);
    }

    // Add country for international addresses
    if (addr.country) {
      parts.push(addr.country);
    }

    return parts.join(", ");
  };

  const searchAddress = useCallback(
    async (query: string) => {
      if (query.length < 2) {
        setSuggestions([]);
        return;
      }

      setLoading(true);
      try {
        // Build URL with country code to prioritize results
        const params = new URLSearchParams({
          q: query,
          format: "json",
          limit: "8",
          addressdetails: "1",
        });

        if (countryCode) {
          params.append("countrycodes", countryCode.toLowerCase());
        }

        const response = await fetch(
          `https://nominatim.openstreetmap.org/search?${params.toString()}`
        );
        const data = await response.json();
        setSuggestions(data);
      } catch (error) {
        console.error("Error searching address:", error);
        setSuggestions([]);
      } finally {
        setLoading(false);
      }
    },
    [countryCode]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      if (inputValue && showSuggestions) {
        searchAddress(inputValue);
      }
    }, 250); // Reduced from 300ms for faster response

    return () => clearTimeout(timer);
  }, [inputValue, showSuggestions, searchAddress]);

  const handleSelectAddress = (suggestion: AddressSuggestion) => {
    const lat = parseFloat(suggestion.lat);
    const lon = parseFloat(suggestion.lon);
    const formattedAddr = formatAddress(suggestion);

    setInputValue(formattedAddr);
    setSuggestions([]);
    setShowSuggestions(false);

    if (onAddressSelect && !isNaN(lat) && !isNaN(lon)) {
      console.log("lat", lat);
      console.log("lon", lon);
      console.log("formattedAddr", formattedAddr);
      onAddressSelect(formattedAddr, lat, lon);
    }
  };

  return (
    <ThemedView style={styles.container}>
      {label && <ThemedText type="subtitle">{label}</ThemedText>}

      <View
        style={[
          styles.inputWrapper,
          { backgroundColor: isDark ? "#2c2c2e" : "#f2f2f4" },
        ]}
      >
        <ThemedText style={styles.inputIcon}>📍</ThemedText>
        <TextInput
          value={inputValue}
          onChangeText={(text) => {
            setInputValue(text);
            setShowSuggestions(true);
          }}
          onFocus={() => setShowSuggestions(true)}
          placeholder={placeholder}
          placeholderTextColor="#9aa2a6"
          style={[styles.input, { color: isDark ? "#fff" : "#000" }]}
        />
        {loading && <ActivityIndicator size="small" color="#6b6b6b" />}
      </View>

      {error && (
        <ThemedText style={{ color: "#ef4444", fontSize: 12, marginTop: 4 }}>
          {error}
        </ThemedText>
      )}

      {showSuggestions && suggestions.length > 0 && (
        <View
          style={[
            styles.suggestionsContainer,
            {
              backgroundColor: isDark ? "#1c1c1e" : "#fff",
              borderColor: isDark ? "#3a3a3c" : "#d7dee3",
            },
          ]}
        >
          <FlatList
            data={suggestions}
            keyExtractor={(item) => item.place_id}
            scrollEnabled={false}
            renderItem={({ item }) => (
              <Pressable
                style={[
                  styles.suggestionItem,
                  { borderBottomColor: isDark ? "#3a3a3c" : "#f0f0f0" },
                ]}
                onPress={() => handleSelectAddress(item)}
              >
                {disableDarkMode ? (
                  <Text style={[styles.suggestionText, { color: "#000" }]}>
                    {formatAddress(item)}
                  </Text>
                ) : (
                  <ThemedText style={styles.suggestionText}>
                    {formatAddress(item)}
                  </ThemedText>
                )}
              </Pressable>
            )}
          />
        </View>
      )}
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    gap: 8,
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 14,
    paddingHorizontal: 12,
    height: 52,
    marginTop: 8,
  },
  inputIcon: {
    marginRight: 8,
    fontSize: 18,
  },
  input: {
    flex: 1,
    fontSize: 16,
  },
  suggestionsContainer: {
    borderRadius: 12,
    borderWidth: 1,
    maxHeight: 200,
    overflow: "hidden",
    marginTop: 4,
  },
  suggestionItem: {
    padding: 12,
    borderBottomWidth: 1,
  },
  suggestionText: {
    fontSize: 14,
  },
});
