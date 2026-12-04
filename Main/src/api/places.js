import { request } from './client';

export function fetchPlaces() {
  return request('/places', 'GET');
}

export function deletePlace(id) {
  return request('/places/' + encodeURIComponent(id), 'DELETE');
}

export function writePlace(fields, id) {
  return id ? request('/places/' + encodeURIComponent(id), 'PATCH', fields)
    : request('/places', 'POST', fields);
}
