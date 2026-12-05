import { supabase } from './supabase';

function normalize(place) {
  return { ...place, date: place.date ?? '' };
}

function payload(fields) {
  return { ...fields, date: fields.date || null };
}

export async function fetchPlaces() {
  const { data, error } = await supabase.from('places').select('*').order('created_at');
  if (error) throw new Error(error.message);
  return data.map(normalize);
}

export async function deletePlace(id) {
  const { data, error } = await supabase.from('places').delete().eq('id', id).select('id');
  if (error) throw new Error(error.message);
  if (!data.length) throw new Error('Place not found.');
}

export async function writePlace(fields, id) {
  const query = id
    ? supabase.from('places').update(payload(fields)).eq('id', id)
    : supabase.from('places').insert(payload(fields));
  const { data, error } = await query.select().single();
  if (error) throw new Error(error.message);
  return normalize(data);
}
