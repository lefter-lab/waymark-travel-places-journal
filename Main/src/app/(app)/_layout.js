import { Tabs } from 'expo-router';
import { PlacesProvider } from '../../context/PlacesContext';

export default function AppTabsLayout() {
  return <PlacesProvider><JournalTabs /></PlacesProvider>;
}

function JournalTabs() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#245A4A',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#E3E9E3',
        },
      }}
    >
      <Tabs.Screen name="places" options={{ title: 'Places' }} />
      <Tabs.Screen name="profile" options={{ title: 'Profile' }} />
    </Tabs>
  );
}
