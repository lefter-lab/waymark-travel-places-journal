import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { existsSync, readFileSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { validatePlace } from './validatePlace.js';

import { authenticate, currentUser, endSession, HttpError } from './auth.js';

const port = Number(process.env.PORT) || 3000;

function sendJson(response, status, data) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(data));
}

async function readObject(request) {
  request.setEncoding('utf8');
  let body = '';
  for await (const chunk of request) {
    body += chunk;
    if (body.length > 65536) throw new HttpError(413, 'Request is too large.');
  }
  let data;
  try { data = JSON.parse(body); } catch { throw new HttpError(400, 'Expected a JSON object'); }
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new HttpError(400, 'Expected a JSON object');
  }
  return data;
}

function readPlaces(placesFile) {
  return existsSync(placesFile) ? JSON.parse(readFileSync(placesFile, 'utf8')) : [];
}

function savePlaces(placesFile, places) {
  const tempFile = placesFile + '.tmp';
  writeFileSync(tempFile, JSON.stringify(places, null, 2) + '\n');
  renameSync(tempFile, placesFile);
}

const server = createServer(async (request, response) => {
  const path = request.url.split('?')[0];
  const placeRoute = /^\/places\/([^/]+)$/.exec(path);

  try {
    response.setHeader('Cache-Control', 'no-store');
    const origin = request.headers.origin;
    if (origin) {
      response.setHeader('Vary', 'Origin');
      const localOrigin = new URL('http://' + request.headers.host);
      const allowed = origin === process.env.WEB_ORIGIN ||
        origin === 'http://' + localOrigin.hostname + ':8081' ||
        origin === 'http://' + localOrigin.hostname + ':8082';
      if (!allowed) return sendJson(response, 403, { error: 'Origin not allowed' });
      response.setHeader('Access-Control-Allow-Origin', origin);
      response.setHeader('Access-Control-Allow-Credentials', 'true');
    }
    if (request.method === 'OPTIONS') {
      response.writeHead(204, {
        'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type, Authorization, X-Waymark-Client',
      });
      return response.end();
    }
    if (request.method === 'GET' && path === '/health') {
      return sendJson(response, 200, { status: 'ok', service: 'waymark-rest' });
    }
    if (request.method === 'POST' && ['/auth/register', '/auth/login'].includes(path)) {
      if (!request.headers['content-type']?.startsWith('application/json')) throw new HttpError(415, 'Expected application/json.');
      const creating = path === '/auth/register';
      const session = await authenticate(creating ? 'register' : 'login', await readObject(request), request, response);
      return sendJson(response, creating ? 201 : 200, session);
    }
    if (request.method === 'POST' && path === '/auth/logout') {
      endSession(request, response);
      return sendJson(response, 200, { signedOut: true });
    }
    const user = currentUser(request);
    if (!user) throw new HttpError(401, 'Please sign in to access your journal.');
    if (request.method === 'GET' && path === '/auth/session') return sendJson(response, 200, { user });
    const placesFile = fileURLToPath(new URL('./data/private/places-' + user.id + '.json', import.meta.url));
    if (request.method === 'GET' && path === '/places') {
      return sendJson(response, 200, readPlaces(placesFile));
    }

    const creating = request.method === 'POST' && path === '/places';
    const updating = request.method === 'PATCH' && placeRoute;
    const deleting = request.method === 'DELETE' && placeRoute;
    if (!creating && !updating && !deleting) {
      return sendJson(response, 404, { error: 'Not found' });
    }

    let data;
    if (creating || updating) {
      data = await readObject(request);
    }

    const places = readPlaces(placesFile);
    if (creating) {
      const { place, errors } = validatePlace(data);
      if (Object.keys(errors).length) return sendJson(response, 400, { error: 'Invalid place', fields: errors });
      place.id = randomUUID();
      places.push(place);
      savePlaces(placesFile, places);
      return sendJson(response, 201, place);
    }

    const id = placeRoute[1];
    const index = places.findIndex((place) => place.id === id);
    if (index === -1) return sendJson(response, 404, { error: 'Place not found' });
    if (deleting) {
      places.splice(index, 1);
      savePlaces(placesFile, places);
      response.writeHead(204);
      return response.end();
    }

    const { place, errors } = validatePlace(data, places[index]);
    if (Object.keys(errors).length) return sendJson(response, 400, { error: 'Invalid place', fields: errors });
    places[index] = place;
    savePlaces(placesFile, places);
    return sendJson(response, 200, places[index]);
  } catch (error) {
    if (error instanceof HttpError) return sendJson(response, error.status, { error: error.message });
    console.error('Places storage error:', error);
    return sendJson(response, 500, { error: 'Could not access places' });
  }
});

server.listen(port, () => {
  console.log(`Waymark REST API listening on http://localhost:${port}`);
});
