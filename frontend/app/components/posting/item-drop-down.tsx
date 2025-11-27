import React, { useCallback, useState, useEffect } from "react";
import { StyleSheet, View, useColorScheme } from "react-native";
import { ThemedText } from "../../components/themed-text";
import { ThemedView } from "../../components/themed-view";
import { Picker } from "@react-native-picker/picker";
import { useAuth } from "@/lib/auth-context";
import { Sparkles } from "lucide-react-native";

type Props = {
  label?: string;
  value?: string;
  onChange?: (text: string) => void;
  showAiSuggested?: boolean;
};

export default function Dropdown({
  label,
  value,
  onChange,
  showAiSuggested = false,
}: Props) {
  const { auth } = useAuth();
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";
  const [categories, setCategories] = useState<
    { category_path: string; category_name: string; attributes: string[] }[]
  >([]);

  const getCategories = useCallback(async () => {
    try {
      const url =
        "https://lkoqfuyydutxtxrxubxd.supabase.co/functions/v1/taxonomy/categories";
      const res = await fetch(url, {
        method: "GET",
        headers: {
          Authorization: `Bearer ${auth.accessToken}`,
        },
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Get categories failed: ${res.status} ${text}`);
      }

      const data = await res.json();
      return data;
    } catch (error) {
      console.error("Get categories", error);
      throw error;
    }
  }, [auth.accessToken]);

  useEffect(() => {
    getCategories()
      .then((data) => {
        setCategories(data);
        // Auto-select first category if no value is set
        if (data.length > 0 && !value && onChange) {
          onChange(data[0].category_path);
        }
      })
      .catch(console.error);
  }, []);

  const inputStyle = {
    borderColor: isDark ? "#3a3a3c" : "#d7dee3",
    backgroundColor: isDark ? "#1c1c1e" : "#ffffff",
  };

  const textColor = isDark ? "#ffffff" : "#000000";
  const pickerStyle = {
    color: textColor,
    backgroundColor: "transparent", // use wrapper background, avoid inner border clipping
    borderWidth: 0,
    borderColor: "transparent",
  };

  return (
    <ThemedView style={styles.container}>
      <View style={styles.labelContainer}>
        <ThemedText type="subtitle">{label}</ThemedText>
        {showAiSuggested && (
          <View style={styles.aiSuggestedBadge}>
            <Sparkles size={12} color="#4b5563" strokeWidth={2} />
            <ThemedText style={styles.aiSuggestedText}>AI suggested</ThemedText>
          </View>
        )}
      </View>

      <View style={[styles.inputWrapper, inputStyle]}>
        <Picker
          selectedValue={value}
          onValueChange={onChange}
          style={pickerStyle}
          dropdownIconColor={textColor}
          itemStyle={{ color: textColor }}
        >
          {categories.map((category) => (
            <Picker.Item
              key={category.category_path}
              label={category.category_name}
              value={category.category_path}
              color={textColor}
            />
          ))}
        </Picker>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
    gap: 8,
  },
  labelContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  aiSuggestedBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 2,
    // backgroundColor: "#f3e8ff",
    borderRadius: 12,
  },
  aiSuggestedText: {
    fontSize: 12,
    color: "#4b5563",
    fontWeight: "500",
  },
  inputWrapper: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#d7dee3",
    overflow: "hidden",
    paddingVertical: 4,
  },
  input: {
    height: 48,
    paddingHorizontal: 16,
    paddingVertical: 8,
    fontSize: 16,
    backgroundColor: "transparent",
  },
  inputMultiline: {
    height: 120,
    textAlignVertical: "top",
    paddingTop: 12,
  },
});
