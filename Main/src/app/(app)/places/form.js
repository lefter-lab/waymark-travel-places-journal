import { useEffect, useRef, useState } from 'react';
import { Link, Stack, router, useLocalSearchParams } from 'expo-router';
import { Button, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import DateField from '../../../components/DateField';
import { usePlaces } from '../../../context/PlacesContext';
import JournalStatus from '../../../components/JournalStatus';
import * as Location from 'expo-location';

const statuses = { visited: 'Visited', planned: 'Planned', dream: 'Dream' };

export default function PlaceFormScreen() {
  const { id } = useLocalSearchParams();
  const { places, loading, loadError, savePlace } = usePlaces();
  const place = places.find(item => item.id === id);
  if (id !== undefined && !place) {
    if (loading || loadError) return <JournalStatus />
    return <View style={styles.content}><Text>Place not found</Text><Link href="/places" replace>Back to places</Link></View>;
  }
  return <PlaceForm key={place?.id ?? 'new'} place={place} savePlace={savePlace} />;
}

function PlaceForm({ place, savePlace }) {
  const [values, setValues] = useState({
    name: place?.name ?? '', country: place?.country ?? '', city: place?.city ?? '',
    status: place?.status ?? '', date: place?.date ?? '', notes: place?.notes ?? '',
    latitude: place?.latitude ?? null, longitude: place?.longitude ?? null,
  });
  const [submitted, setSubmitted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState('');
  const [locating, setLocating] = useState(false);
  const [locationError, setLocationError] = useState('');
  const submitting = useRef(false);
  const mounted = useRef(false);
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; };
  }, []);
  const title = place ? 'Edit place' : 'Add place';
  const name = values.name.trim();
  const country = values.country.trim();
  const date = values.date;
  const parsedDate = new Date(date + 'T00:00:00Z');
  const errors = {
    name: !name ? 'Enter a place name.' : name.length < 2 ? 'Use at least 2 characters.' : '',
    country: country ? '' : 'Enter a country.',
    status: Object.hasOwn(statuses, values.status) ? '' : 'Choose a status.',
    date: date && (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !Number.isFinite(parsedDate.getTime())
      || parsedDate.toISOString().slice(0, 10) !== date) ? 'Choose a valid date.' : '',
  };

  function update(field, value) {
    setValues(current => ({ ...current, [field]: value }));
  }

  async function locate() {
    setLocationError('');
    setLocating(true);
    let timer;
    try {
      const { granted } = await Location.requestForegroundPermissionsAsync();
      if (!granted) throw new Error('Location permission was denied. You can still save the place.');
      const position = await Promise.race([
        Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced }),
        new Promise((_, reject) => {
          timer = setTimeout(() => reject(new Error('Location timed out. Try again or save without it.')), 20000);
        }),
      ]);
      if (mounted.current) setValues(current => ({ ...current, latitude: position.coords.latitude, longitude: position.coords.longitude }));
    } catch (error) {
      if (mounted.current) setLocationError(error.message || 'Location is unavailable. Try again.');
    } finally {
      clearTimeout(timer);
      if (mounted.current) setLocating(false);
    }
  }

  async function save() {
    setSubmitted(true);
    if (Object.values(errors).some(Boolean) || submitting.current) return;
    submitting.current = true;
    setSaving(true);
    setSaveError('');
    try {
      const id = await savePlace({ ...values, name, country, city: values.city.trim(), notes: values.notes.trim() }, place?.id);
      if (!mounted.current) return;
      if (place && router.canGoBack()) router.back();
      else router.replace({ pathname: '/places/[id]', params: { id } });
    } catch (error) {
      if (mounted.current) setSaveError(error.message);
    } finally {
      submitting.current = false;
      if (mounted.current) setSaving(false);
    }
  }

  function textField(field, label, error = '') {
    return (
      <View>
        <Text style={styles.label}>{label}</Text>
        <TextInput accessibilityLabel={label} value={values[field]} onChangeText={value => update(field, value)}
          multiline={field === 'notes'} style={[styles.input, field === 'notes' && styles.notes]} />
        {submitted && error ? <Text accessibilityRole="alert" style={styles.error}>{error}</Text> : null}
      </View>
    );
  }

  return (
    <SafeAreaView edges={['left', 'right']} style={styles.screen}>
      <Stack.Screen options={{ title }} />
      <StatusBar style="dark" />
      <KeyboardAvoidingView style={styles.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          {textField('name', 'Place name', errors.name)}
          {textField('country', 'Country', errors.country)}
          {textField('city', 'City (optional)')}
          <View>
            <Text style={styles.label}>Status</Text>
            <View style={styles.options}>
              {Object.entries(statuses).map(([key, label]) => (
                <Pressable key={key} accessibilityRole="radio" accessibilityState={{ checked: key === values.status }}
                  onPress={() => update('status', key)} style={[styles.option, key === values.status && styles.selected]}>
                  <Text style={{ color: key === values.status ? 'white' : '#245A4A' }}>{label}</Text>
                </Pressable>
              ))}
            </View>
            {submitted && errors.status ? <Text accessibilityRole="alert" style={styles.error}>{errors.status}</Text> : null}
          </View>
          <View>
            <Text style={styles.label}>Date (optional)</Text>
            <DateField value={values.date} onChange={value => update('date', value)} />
            {submitted && errors.date ? <Text accessibilityRole="alert" style={styles.error}>{errors.date}</Text> : null}
          </View>
          {textField('notes', 'Journal notes (optional)')}
          <View>
            <Text style={styles.label}>Coordinates (optional)</Text>
            {values.latitude != null && values.longitude != null &&
              <Text>{values.latitude.toFixed(5)}, {values.longitude.toFixed(5)}</Text>}
            <Button title={locating ? 'Finding location…' : 'Use current location'} onPress={locate} disabled={locating || saving} />
            {locationError ? <Text accessibilityRole="alert" style={styles.error}>{locationError}</Text> : null}
          </View>
          {saveError ? <Text accessibilityRole="alert" style={styles.error}>{saveError}</Text> : null}
          <Button title={saving ? 'Saving…' : 'Save place'} disabled={saving || locating} color="#245A4A" onPress={save} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#F4F6F2' },
  content: { padding: 20, gap: 16 },
  label: { color: '#1F2E28', fontWeight: '700', marginBottom: 6 },
  input: { backgroundColor: '#FFFFFF', borderWidth: 1, borderColor: '#8B9991', borderRadius: 8, padding: 12, fontSize: 16 },
  notes: { minHeight: 80, textAlignVertical: 'top' },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  option: { justifyContent: 'center', minHeight: 44, paddingHorizontal: 14, borderRadius: 22, borderWidth: 1, borderColor: '#245A4A' },
  selected: { backgroundColor: '#245A4A' },
  error: { marginTop: 4, color: '#992B20' },
});
