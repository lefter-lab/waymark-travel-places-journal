import { StyleSheet, Text, TextInput, View } from 'react-native';

/** @param {import('react-native').TextInputProps & {label: string, error?: string}} props */
export default function AuthField({
  label,
  error,
  value, onChangeText,
  placeholder,
  autoCapitalize = 'sentences',
  autoComplete,
  keyboardType = 'default',
  secureTextEntry = false,
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.label}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChangeText}
        autoCapitalize={autoCapitalize}
        autoComplete={autoComplete}
        keyboardType={keyboardType}
        placeholder={placeholder}
        placeholderTextColor="#8A9690"
        secureTextEntry={secureTextEntry}
        style={styles.input}
      />
      {error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  field: {
    marginBottom: 16,
  },
  label: {
    color: '#33443B',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  error: {
    color: '#992B20',
    marginTop: 6,
  },
  input: {
    backgroundColor: '#FFFFFF',
    borderColor: '#D8E0D9',
    borderRadius: 12,
    borderWidth: 1,
    color: '#1F2E28',
    fontSize: 16,
    minHeight: 50,
    paddingHorizontal: 14,
  },
});
