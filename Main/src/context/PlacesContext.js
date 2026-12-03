import { createContext, useContext, useRef, useState } from 'react';

/** @typedef {{ id: string, name: string, status: string, city?: string, country?: string, notes?: string, date?: string, latitude?: number, longitude?: number }} Place */

/** @typedef {{ places: Place[], savePlace: (fields: Omit<Place, 'id'>, id?: string) => string }} Journal */
const PlacesContext = createContext(/** @type {Journal | null} */ (null));

export function PlacesProvider({ children }) {
  const [places, setPlaces] = useState(/** @type {Place[]} */ ([]));
  const nextId = useRef(1);

  function savePlace(fields, id) {
    const savedId = id ?? String(nextId.current++);
    setPlaces(current => id
      ? current.map(place => place.id === id ? { ...place, ...fields } : place)
      : [...current, { ...fields, id: savedId }]);
    return savedId;
  }

  return <PlacesContext.Provider value={{ places, savePlace }}>{children}</PlacesContext.Provider>;
}

export function usePlaces() {
  const journal = useContext(PlacesContext);
  if (!journal) throw new Error('usePlaces requires PlacesProvider');
  return journal;
}
