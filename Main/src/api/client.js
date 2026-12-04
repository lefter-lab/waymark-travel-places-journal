import Constants from 'expo-constants';
import { Platform } from 'react-native';
import { getToken } from './token';

export class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}

const expiredListeners = new Set();
export function onSessionExpired(listener) {
  expiredListeners.add(listener);
  return () => { expiredListeners.delete(listener); };
}

function apiBase() {
  const configured = process.env.EXPO_PUBLIC_API_URL;
  if (configured) return configured.replace(/\/+$/, '');
  const hostUri = Constants.expoConfig?.hostUri;
  const host = Platform.OS === 'web' ? window.location.hostname
    : hostUri ? new URL('http://' + hostUri).hostname : null;
  if (!host) throw new Error('The journal server address is missing.');
  return 'http://' + host + ':3000';
}

/** @param {string} path @param {string} method @param {object} [fields] */
export async function request(path, method, fields = undefined) {
  const url = apiBase() + path;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 12000);
  try {
    const token = await getToken();
    /** @type {Record<string, string>} */
    const headers = {};
    if (fields) headers['Content-Type'] = 'application/json';
    if (Platform.OS !== 'web') {
      headers['X-Waymark-Client'] = 'native';
      if (token) headers.Authorization = 'Bearer ' + token;
    }
    const response = await fetch(url, {
      method, signal: controller.signal,
      headers, credentials: Platform.OS === 'web' ? 'include' : 'omit',
      body: fields ? JSON.stringify(fields) : undefined,
    });
    if (response.status === 204) return null;
    const data = await response.json().catch(() => null);
    if (!response.ok) {
      if (response.status === 401 && path.startsWith('/places')) {
        expiredListeners.forEach(listener => listener());
      }
      const details = Object.values(data?.fields ?? {}).join(' ');
      throw new ApiError(response.status, details || data?.error || 'The journal server rejected the request.');
    }
    if (data === null) throw new Error('The journal server returned an unreadable response.');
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
