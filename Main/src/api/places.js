import Constants from 'expo-constants';
import { Platform } from 'react-native';

function apiBase() {
  const configured = process.env.EXPO_PUBLIC_API_URL;
  if (configured) return configured.replace(/\/+$/, '');
  const hostUri = Constants.expoConfig?.hostUri;
  const host = Platform.OS === 'web' ? window.location.hostname
    : hostUri ? new URL('http://' + hostUri).hostname : null;
  if (!host) throw new Error('The journal server address is missing.');
  return 'http://' + host + ':3000';
}

async function request(path, method, fields = undefined) {
  const url = apiBase() + path;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(url, {
      method, signal: controller.signal,
      headers: fields ? { 'Content-Type': 'application/json' } : undefined,
      body: fields ? JSON.stringify(fields) : undefined,
    });
    const data = await response.json();
    if (!response.ok) {
      const details = Object.values(data.fields ?? {}).join(' ');
      throw new Error(details || data.error || 'The journal server rejected the request.');
    }
    return data;
  } catch (error) {
    if (error instanceof TypeError || error.name === 'AbortError') {
      throw new Error('Cannot reach the journal server. Check your connection and try again.');
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}

export function fetchPlaces() {
  return request('/places', 'GET');
}

export function writePlace(fields, id) {
  return id ? request('/places/' + encodeURIComponent(id), 'PATCH', fields)
    : request('/places', 'POST', fields);
}
