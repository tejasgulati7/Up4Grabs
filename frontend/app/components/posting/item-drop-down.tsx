import React from 'react';
import { StyleSheet, View } from 'react-native';
import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';
import { Picker } from '@react-native-picker/picker';
import { useAuth } from "@/lib/auth-context";
import { useCallback } from 'react';
import { useState, useEffect } from "react";

type Props = {
  label?: string;
  value?: string;
  onChange?: (text: string) => void;
};

export default function Dropdown({
  label,
  value,
  onChange
}: Props) {
  const { auth } = useAuth();
  const [categories, setCategories] = useState<
  { category_path: string; category_name: string; attributes: string[] }[]
  >([]);

  const getCategories = useCallback(async () => {
    try {
      const url = 'https://lkoqfuyydutxtxrxubxd.supabase.co/functions/v1/taxonomy/categories';
      const res = await fetch(url, {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${auth.accessToken}`
        },
      });

      if (!res.ok)
        {
          const text = await res.text();
          throw new Error(`Get categories failed: ${res.status} ${text}`);
        }

      const data = await res.json();
      return data;
    } catch (error) {
      console.error('Get categories', error);
      throw error;
    }
  } , [auth.accessToken]);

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

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="subtitle">{label}</ThemedText>

      <View style={styles.inputWrapper}>
        <Picker
            selectedValue={value}
            onValueChange={onChange}
          >
            {categories.map((category) => (
              <Picker.Item
              key={category.category_path}
              label={category.category_name}
              value={category.category_path}
            />
            ))}
          </Picker>
      </View>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    width: '100%',
    gap: 8,
  },
  inputWrapper: {
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#d7dee3',
    overflow: 'hidden',
  },
  input: {
    height: 48,
    paddingHorizontal: 16,
    paddingVertical: 8,
    fontSize: 16,
    backgroundColor: 'transparent',
  },
  inputMultiline: {
    height: 120,
    textAlignVertical: 'top',
    paddingTop: 12,
  },
});
