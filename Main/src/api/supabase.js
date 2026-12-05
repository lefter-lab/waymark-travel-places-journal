import 'react-native-url-polyfill/auto';
import { createClient } from '@supabase/supabase-js';
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { supabaseAnonKey, supabaseUrl } from './supabaseConfig';

const storage = {
  getItem: key => SecureStore.getItemAsync(key),
  setItem: (key, value) => SecureStore.setItemAsync(key, value),
  removeItem: key => SecureStore.deleteItemAsync(key),
};

const url = process.env.EXPO_PUBLIC_SUPABASE_URL || supabaseUrl;
const key = process.env.EXPO_PUBLIC_SUPABASE_ANON_KEY || supabaseAnonKey;
if (!url || !key) throw new Error('Supabase configuration is missing.');

export const supabase = createClient(url, key, {
  auth: {
    ...(Platform.OS === 'web' ? {} : { storage }),
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: Platform.OS === 'web',
  },
});
