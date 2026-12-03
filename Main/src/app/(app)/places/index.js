import PlacesList from '../../../components/PlacesList';
import { usePlaces } from '../../../context/PlacesContext';

export default function PlacesScreen() {
  const { places } = usePlaces();
  return <PlacesList places={places} />;
}
