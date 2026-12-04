import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import { deletePlace, fetchPlaces, writePlace } from '../api/places';

/** @typedef {{ id: string, name: string, status: string, city?: string, country?: string, notes?: string, date?: string, latitude?: number, longitude?: number }} Place */

/** @typedef {{ places: Place[], loading: boolean, loadError: string, refresh: () => Promise<void>, savePlace: (fields: Omit<Place, 'id'>, id?: string) => Promise<string>, removePlace: (id: string) => Promise<void> }} Journal */
const PlacesContext = createContext(/** @type {Journal | null} */ (null));

export function PlacesProvider({ children }) {
  const [places, setPlaces] = useState(/** @type {Place[]} */ ([]));
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const revision = useRef(0);

  const refresh = useCallback(async () => {
    const current = ++revision.current;
    setLoading(true);
    setLoadError('');
    try {
      const entries = await fetchPlaces();
      if (current === revision.current) setPlaces(entries);
    } catch (error) {
      if (current === revision.current) setLoadError(error.message);
    } finally {
      if (current === revision.current) setLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
    return () => { revision.current++; };
  }, [refresh]);

  async function savePlace(fields, id) {
    const saved = await writePlace(fields, id);
    setPlaces(current => current.some(place => place.id === saved.id)
      ? current.map(place => place.id === saved.id ? saved : place)
      : [...current, saved]);
    // Supersede any list request started before the write.
    refresh();
    return saved.id;
  }

  async function removePlace(id) {
    await deletePlace(id);
    setPlaces(current => current.filter(place => place.id !== id));
    refresh();
  }

  return <PlacesContext.Provider value={{ places, loading, loadError, refresh, savePlace, removePlace }}>{children}</PlacesContext.Provider>;
}

export function usePlaces() {
  const journal = useContext(PlacesContext);
  if (!journal) throw new Error('usePlaces requires PlacesProvider');
  return journal;
}
