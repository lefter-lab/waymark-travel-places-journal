import { createContext } from 'react';

/** @typedef {{ id: string, name: string, status: string, city?: string, country?: string, notes?: string, date?: string, latitude?: number, longitude?: number }} Place */

// Both screens read the same journal. The API integration will supply its entries.
export const PlacesContext = createContext(/** @type {Place[]} */ ([]));
