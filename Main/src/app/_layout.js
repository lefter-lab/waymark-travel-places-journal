import { Stack } from 'expo-router';
import { ActivityIndicator, Button, Text, View } from 'react-native';
import { AuthProvider, useAuth } from '../context/AuthContext';

export default function RootLayout() {
  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  );
}

function RootNavigator() {
  const { isAuthenticated, restoring, restoreError, retry } = useAuth();
  if (restoring || restoreError) {
    return <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center', padding: 24, gap: 12 }}>
      {restoring ? <ActivityIndicator accessibilityLabel="Restoring session" /> : <>
        <Text accessibilityRole="alert">{restoreError}</Text>
        <Button title="Try again" onPress={retry} />
      </>}
    </View>;
  }

  return (
    <Stack screenOptions={{ headerShown: false }}>
      <Stack.Protected guard={!isAuthenticated}>
        <Stack.Screen name="(auth)" />
      </Stack.Protected>

      <Stack.Protected guard={isAuthenticated}>
        <Stack.Screen name="(app)" />
      </Stack.Protected>
    </Stack>
  );
}
