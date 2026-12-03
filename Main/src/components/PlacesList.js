import { useState } from 'react';
import { Link } from 'expo-router';
import { Button, FlatList, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { usePlaces } from '../context/PlacesContext';
import JournalStatus from './JournalStatus';

const labels = { all: 'All', visited: 'Visited', planned: 'Planned', dream: 'Dream' };

export default function PlacesList() {
  const { places, loading, loadError, refresh } = usePlaces();
  const [filter, setFilter] = useState('all');
  const visiblePlaces = filter === 'all' ? places : places.filter(place => place.status === filter);

  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Your places</Text>
      <Link href="/places/form" style={styles.addLink}>Add place</Link>
      {Platform.OS === 'web' && <Button title="Refresh" disabled={loading} onPress={refresh} />}
      <View style={styles.filters}>
        {Object.entries(labels).map(([status, label]) => (
          <Pressable
            key={status}
            accessibilityRole="button"
            accessibilityState={{ selected: filter === status }}
            onPress={() => setFilter(status)}
            style={[styles.chip, filter === status && styles.selected]}
          >
            <Text style={filter === status ? styles.activeText : styles.text}>{label}</Text>
          </Pressable>
        ))}
      </View>
      <FlatList
        refreshing={loading}
        onRefresh={refresh}
        ListHeaderComponent={<JournalStatus />}
        data={visiblePlaces}
        keyExtractor={place => place.id}
        renderItem={({ item }) => (
          <Link href={{ pathname: '/places/[id]', params: { id: item.id } }} asChild>
            <Pressable style={styles.card} accessibilityRole="link">
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.text}>
                {[item.city, item.country, labels[item.status]].filter(Boolean).join(' · ')}
              </Text>
            </Pressable>
          </Link>
        )}
        ListEmptyComponent={
          !loading && !loadError ? <Text style={styles.text}>
            {filter === 'all' ? 'Your journal is empty.' : `No places marked ${labels[filter]}.`}
          </Text> : undefined
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  addLink: { color: '#245A4A', fontWeight: '700', paddingVertical: 10, textDecorationLine: 'underline' },
  screen: { flex: 1, backgroundColor: '#F4F6F2', padding: 20 },
  title: { color: '#1F2E28', fontSize: 28, fontWeight: '700' },
  filters: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginVertical: 16 },
  chip: {
    justifyContent: 'center', minHeight: 44, paddingHorizontal: 14, borderRadius: 22,
    borderWidth: 1, borderColor: '#245A4A',
  },
  selected: { backgroundColor: '#245A4A' },
  activeText: { color: '#FFFFFF', fontWeight: '700' },
  text: { color: '#33443B' },
  card: { backgroundColor: '#FFFFFF', borderRadius: 12, padding: 16, marginBottom: 8 },
  name: { color: '#1F2E28', fontWeight: '700', fontSize: 18, marginBottom: 4 },
});
