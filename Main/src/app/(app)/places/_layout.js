import { Stack } from 'expo-router';

export default function PlacesStackLayout() {
  return (
    <Stack
      screenOptions={{
        headerStyle: { backgroundColor: '#F4F6F2' },
        headerShadowVisible: false,
        headerTitleStyle: { color: '#1F2E28', fontWeight: '700' },
      }}
    >
      <Stack.Screen name="index" options={{ title: 'Places' }} />
      <Stack.Screen name="[id]" options={{ title: 'Place details' }} />
      <Stack.Screen name="form" options={{ title: 'Place form' }} />
    </Stack>
  );
}
