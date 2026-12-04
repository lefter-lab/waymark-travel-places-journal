import { useState } from 'react';
import { Link, router, useLocalSearchParams } from 'expo-router';
import { Button, ScrollView, StyleSheet, Text, View } from 'react-native';
import { usePlaces } from '../../../context/PlacesContext';
import JournalStatus from '../../../components/JournalStatus';

export default function PlaceDetailsScreen() {
  const { id } = useLocalSearchParams();
  const { places, loading, loadError, removePlace } = usePlaces();
  const place = places.find(entry => entry.id === id);
  const [confirming, setConfirming] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  async function confirmDelete() {
    if (!place || deleting) return;
    setDeleting(true);
    setError('');
    try {
      await removePlace(place.id);
      router.dismissTo('/places');
    } catch (failure) {
      setError(failure.message);
      setDeleting(false);
    }
  }

  if (!place) {
    if (loading || loadError) return <JournalStatus />;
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
      <Link href={{ pathname: '/places/form', params: { id: place.id } }} style={styles.link}>Edit place</Link>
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
      {confirming ? (
        <View style={{ gap: 8 }}>
          <Text style={styles.body}>Delete {place.name} from your journal?</Text>
          <Button title="Cancel" disabled={deleting} onPress={() => { setConfirming(false); setError(''); }} />
          <Button title="Confirm delete" color="#992B20" disabled={deleting} onPress={confirmDelete} />
          {error ? <Text accessibilityRole="alert">{error}</Text> : null}
        </View>
      ) : <Button title="Delete place" color="#992B20" onPress={() => setConfirming(true)} />}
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
