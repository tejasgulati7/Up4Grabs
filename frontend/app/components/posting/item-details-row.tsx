import React from 'react';
import { StyleSheet, TextInput, type TextInputProps, View, useColorScheme } from 'react-native';
import { ThemedText } from '../../components/themed-text';
import { ThemedView } from '../../components/themed-view';

type Props = {
  label?: string;
  value?: string;
  onChangeText?: (text: string) => void;
  placeholder?: string;
  multiline?: boolean;
} & TextInputProps;

export default function ItemDetailsRow({
  label,
  value,
  onChangeText,
  placeholder = '',
  multiline = false,
  ...rest
}: Props) {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === 'dark';

  return (
    <ThemedView style={styles.container}>
      <ThemedText type="subtitle">{label}</ThemedText>

      <View style={[styles.inputWrapper, isDark && styles.inputWrapperDark]}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={isDark ? '#9ca3af' : '#6b7280'}
          style={[
            styles.input,
            multiline ? styles.inputMultiline : undefined,
            isDark && styles.inputDark
          ]}
          multiline={multiline}
          {...rest}
        />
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
  inputWrapperDark: {
    borderColor: '#374151',
  },
  input: {
    height: 48,
    paddingHorizontal: 16,
    paddingVertical: 8,
    fontSize: 16,
    backgroundColor: 'transparent',
    color: '#000000',
  },
  inputDark: {
    color: '#ffffff',
  },
  inputMultiline: {
    height: 120,
    textAlignVertical: 'top',
    paddingTop: 12,
  },
});
