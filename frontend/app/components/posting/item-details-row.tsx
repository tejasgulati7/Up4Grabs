import React from 'react';
import { StyleSheet, TextInput, type TextInputProps, View } from 'react-native';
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
  return (
    <ThemedView style={styles.container}>
      <ThemedText type="subtitle">{label}</ThemedText>

      <View style={styles.inputWrapper}>
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          style={[styles.input, multiline ? styles.inputMultiline : undefined]}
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
