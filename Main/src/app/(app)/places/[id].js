import { useContext } from 'react';
import { Link, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { PlacesContext } from '../../../context/PlacesContext';

export default function PlaceDetailsScreen() {
  const { id } = useLocalSearchParams();
  const places = useContext(PlacesContext);
  const place = places.find(entry => entry.id === id);

  if (!place) {
    return (
      <View style={styles.content}>
        <Text style={styles.title}>Place not found</Text>
        <Link href="/places" replace style={styles.link}>Back to places</Link>
      </View>
    );
  }

  const location = [place.city, place.country].filter(Boolean).join(', ');
  return (
    <ScrollView contentContainerStyle={styles.content}>
      <Text style={styles.title}>{place.name}</Text>
      {location ? <Text style={styles.body}>{location}</Text> : null}
      <Text style={styles.status}>{place.status}</Text>
      {place.date ? <Text style={styles.body}>{place.date}</Text> : null}
      {place.notes ? (
        <View>
          <Text style={styles.label}>Journal notes</Text>
          <Text style={styles.body}>{place.notes}</Text>
        </View>
      ) : null}
      {place.latitude != null && place.longitude != null && (
        <Text style={styles.body}>Coordinates: {place.latitude}, {place.longitude}</Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  content: { flexGrow: 1, padding: 20, gap: 12, backgroundColor: '#F4F6F2' },
  title: { color: '#1F2E28', fontSize: 28, fontWeight: '700' },
  body: { color: '#33443B', fontSize: 16, lineHeight: 24 },
  status: { color: '#245A4A', fontWeight: '700', textTransform: 'capitalize' },
  label: { color: '#1F2E28', fontWeight: '700', marginBottom: 4 },
  link: { color: '#245A4A', textDecorationLine: 'underline' },
});
