import { createServer } from 'node:http';
import { randomUUID } from 'node:crypto';
import { readFileSync, renameSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { validatePlace } from './validatePlace.js';

const port = Number(process.env.PORT) || 3000;
const placesFile = fileURLToPath(new URL('./data/places.json', import.meta.url));

function sendJson(response, status, data) {
  response.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8' });
  response.end(JSON.stringify(data));
}

async function readObject(request) {
  request.setEncoding('utf8');
  let body = '';
  for await (const chunk of request) body += chunk;
  const data = JSON.parse(body);
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new Error('Expected a JSON object');
  }
  return data;
}

function readPlaces() {
  return JSON.parse(readFileSync(placesFile, 'utf8'));
}

function savePlaces(places) {
  const tempFile = placesFile + '.tmp';
  writeFileSync(tempFile, JSON.stringify(places, null, 2) + '\n');
  renameSync(tempFile, placesFile);
}

const server = createServer(async (request, response) => {
  const path = request.url.split('?')[0];
  const placeRoute = /^\/places\/([^/]+)$/.exec(path);

  try {
    const origin = request.headers.origin;
    if (origin) {
      response.setHeader('Vary', 'Origin');
      const localOrigin = new URL('http://' + request.headers.host);
      const allowed = origin === process.env.WEB_ORIGIN ||
        origin === 'http://' + localOrigin.hostname + ':8081' ||
        origin === 'http://' + localOrigin.hostname + ':8082';
      if (!allowed) return sendJson(response, 403, { error: 'Origin not allowed' });
      response.setHeader('Access-Control-Allow-Origin', origin);
    }
    if (request.method === 'OPTIONS') {
      response.writeHead(204, {
        'Access-Control-Allow-Methods': 'GET, POST, PATCH, DELETE, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      });
      return response.end();
    }
    if (request.method === 'GET' && path === '/health') {
      return sendJson(response, 200, { status: 'ok', service: 'waymark-rest' });
    }
    if (request.method === 'GET' && path === '/places') {
      return sendJson(response, 200, readPlaces());
    }

    const creating = request.method === 'POST' && path === '/places';
    const updating = request.method === 'PATCH' && placeRoute;
    const deleting = request.method === 'DELETE' && placeRoute;
    if (!creating && !updating && !deleting) {
      return sendJson(response, 404, { error: 'Not found' });
    }

    let data;
    if (creating || updating) {
      try {
        data = await readObject(request);
      } catch {
        return sendJson(response, 400, { error: 'Expected a JSON object' });
      }
    }

    const places = readPlaces();
    if (creating) {
      const { place, errors } = validatePlace(data);
      if (Object.keys(errors).length) return sendJson(response, 400, { error: 'Invalid place', fields: errors });
      place.id = randomUUID();
      places.push(place);
      savePlaces(places);
      return sendJson(response, 201, place);
    }

    const id = placeRoute[1];
    const index = places.findIndex((place) => place.id === id);
    if (index === -1) return sendJson(response, 404, { error: 'Place not found' });
    if (deleting) {
      places.splice(index, 1);
      savePlaces(places);
      response.writeHead(204);
      return response.end();
    }

    const { place, errors } = validatePlace(data, places[index]);
    if (Object.keys(errors).length) return sendJson(response, 400, { error: 'Invalid place', fields: errors });
    places[index] = place;
    savePlaces(places);
    return sendJson(response, 200, places[index]);
  } catch (error) {
    console.error('Places storage error:', error);
    return sendJson(response, 500, { error: 'Could not access places' });
  }
});

server.listen(port, () => {
  console.log(`Waymark REST API listening on http://localhost:${port}`);
});
