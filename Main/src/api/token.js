import * as SecureStore from 'expo-secure-store';

const key = 'waymark.session';
export const getToken = () => SecureStore.getItemAsync(key);
export const setToken = token => SecureStore.setItemAsync(key, token);
export const clearToken = () => SecureStore.deleteItemAsync(key);
