# waymark-travel-places-journal
A React Native travel journal for keeping a personal record of places, visits, and notes.

**[Download the Android USB preview (APK, arm64)](https://github.com/lefter-lab/waymark-travel-places-journal/releases/download/v1.0.0-usb-preview.1/Waymark-USB-preview-arm64.apk)**

This preview connects to the REST server on your computer over USB. Follow the [USB setup instructions](#test-the-android-usb-preview) before signing in.

## Run locally

Use Node.js 24 LTS. Start the API with `npm start` in `REST`. It listens on port 3000. Register an account in Waymark to start a personal journal. The API stores accounts, sessions and each user's places in `REST/data/private/` on the server.

In another terminal, run `npm ci` in `Main`, then `npm run web` for the browser or `npm start` for Expo Go. For a phone, use the same Wi-Fi network as the computer. Waymark uses the Expo development host to reach the API.

For a different server, set `EXPO_PUBLIC_API_URL` in `Main/.env.local` to its base URL (including the port) and restart Expo. For a web client on a different host or a port other than 8081 or 8082, set `WEB_ORIGIN` to the client's exact origin before starting the API.

On the place form, **Use current location** requests foreground location permission and fills in the optional coordinates. In a browser, use localhost or HTTPS. Signed-in sessions last up to 30 days. The browser uses an HTTP-only cookie and the mobile app uses Expo SecureStore. Use HTTPS for a deployed API and set `NODE_ENV=production` for secure cookies.

If upgrading a local installation with an existing demo journal, first register its owner's account. Stop the API, run `node importLegacy.js owner@example.com` in `REST` with that account's actual email, then restart the API. This copies missing entries from the old journal and preserves the original file.

## Test the Android USB preview

The `usb-preview` APK includes the app's JavaScript and connects to the API on the development computer. Start the server with `npm start` in `REST`. Connect the Android phone with USB debugging enabled, run `adb reverse tcp:3000 tcp:3000`, then open Waymark on the phone. Repeat the port forwarding after reconnecting USB.

To build this preview with an Expo account, run `npx eas-cli build --platform android --profile usb-preview` in `Main`. For a local Android build, set `EXPO_PUBLIC_API_URL=http://127.0.0.1:3000` in the build shell, run `npx expo prebuild --platform android` and run `.\gradlew.bat --init-script ../windows-apk.gradle :app:assembleRelease` from `Main/android` on Windows. The APK is written to `app/build/outputs/apk/release/` under that directory.

On Windows, use a short checkout path such as `C:\wm` for local Android builds. Long paths can prevent Ninja from creating intermediate files for native dependencies.
