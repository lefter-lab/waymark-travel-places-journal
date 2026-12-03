# waymark-travel-places-journal
A React Native travel journal for keeping a personal record of places, visits, and notes.

## Run locally

Start the API with `npm start` in `REST`. It listens on port 3000 and saves journal entries in `REST/data/places.json`.

In another terminal, run `npm ci` in `Main`, then `npm run web` for the browser or `npm start` for Expo Go. For a phone, use the same Wi-Fi network as the computer. Waymark uses the Expo development host to reach the API.

For a different server, set `EXPO_PUBLIC_API_URL` in `Main/.env.local` to its base URL (including the port) and restart Expo. For a web client on a different host or a port other than 8081 or 8082, set `WEB_ORIGIN` to the client's exact origin before starting the API.
