import { useContext } from 'react';
import PlacesList from '../../../components/PlacesList';
import { PlacesContext } from '../../../context/PlacesContext';

export default function PlacesScreen() {
  const places = useContext(PlacesContext);
  return <PlacesList places={places} />;
}
