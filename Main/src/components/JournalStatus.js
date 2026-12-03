import { ActivityIndicator, Button, StyleSheet, Text, View } from 'react-native';
import { usePlaces } from '../context/PlacesContext';

export default function JournalStatus() {
  const { loading, loadError, refresh } = usePlaces();
  if (loading) {
    return <View style={styles.box}><ActivityIndicator /><Text>Loading places…</Text></View>;
  }
  if (loadError) {
    return (
      <View style={styles.box}>
        <Text accessibilityRole="alert">{loadError}</Text>
        <Button title="Try again" onPress={refresh} />
      </View>
    );
  }
  return null;
}

const styles = StyleSheet.create({
  box: { alignItems: 'center', padding: 16, gap: 8 },
});
