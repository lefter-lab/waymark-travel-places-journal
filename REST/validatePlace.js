const textFields = ['name', 'country', 'city', 'notes', 'date', 'status'];
const allowedFields = [...textFields, 'latitude', 'longitude'];

function isCalendarDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function validatePlace(data, existing = {}) {
  const fields = Object.keys(data);
  const errors = Object.create(null);
  const changes = {};
  if (!fields.length) errors.body = 'Send at least one place field.';
  for (const field of fields) {
    if (!allowedFields.includes(field)) {
      errors[field] = field === 'id' ? 'The server manages the ID.' : 'Unknown place field.';
    } else if (textFields.includes(field) && typeof data[field] !== 'string') {
      errors[field] = 'Enter text.';
    } else {
      changes[field] = typeof data[field] === 'string' ? data[field].trim() : data[field];
    }
  }

  const place = { ...existing, ...changes };
  if (!place.name) errors.name = 'Enter a place name.';
  else if (typeof place.name !== 'string' || place.name.length < 2) errors.name = 'Use at least 2 characters.';
  if (!place.country) errors.country = 'Enter a country.';
  if (!['visited', 'planned', 'dream'].includes(place.status)) errors.status = 'Choose a valid status.';
  if (place.date && !isCalendarDate(place.date)) errors.date = 'Use a valid date in YYYY-MM-DD format.';
  for (const [field, limit] of [['latitude', 90], ['longitude', 180]]) {
    const value = place[field];
    if (value != null && (!Number.isFinite(value) || Math.abs(value) > limit)) {
      errors[field] = `Enter a number between ${-limit} and ${limit}.`;
    }
  }
  if ((place.latitude == null) !== (place.longitude == null)) errors.coordinates = 'Provide both coordinates.';
  return { place, errors };
}
