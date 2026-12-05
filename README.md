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

## Functional Guide

### Project overview

Waymark is a personal travel journal. Keep places you dream of visiting, trips you plan to take and places you have visited in one list. Use journal notes to remember what sparked your interest or what you experienced there.

### User access and permissions

Guests can sign in or create an account. Signed-in users can view, add, edit and delete places in their own journal. The API checks the session on every journal request and uses the account ID to select the owner's entries.

### Authentication and sessions

When Waymark opens, it checks the saved session with `GET /auth/session`. A valid session opens the journal. A missing or expired session opens the sign-in screen. Registering or signing in starts a session that lasts up to 30 days. The mobile app keeps the token in Expo SecureStore, and the browser uses an HTTP-only cookie. Choosing **Sign out** in **Profile** revokes the session and returns you to sign-in.

### Navigation and place details

Expo Router switches between the authentication stack and two protected tabs. **Profile** shows your name, email and sign-out button. **Places** contains a nested stack with the list, place details and the shared add/edit form.

Each list entry shows its name, location and status. Filter by **Visited**, **Planned** or **Dream**, or choose **All**. Tap an entry to open its details. The list passes the place ID to `/places/[id]`, where the screen finds the matching entry and displays its saved date, notes and coordinates when present. Pull down to refresh the list on mobile, or choose **Refresh** on the web.

### Data source and journal operations

Waymark uses a Node.js REST API. The server stores accounts and sessions in SQLite and saves each account's places in a separate JSON file.

| Action | API request | What happens in the app |
| --- | --- | --- |
| Open the journal or refresh | `GET /places` | The list shows the entries returned for the signed-in account. |
| Select **Add place**, fill in the form and save | `POST /places` | The server assigns an ID and the app opens the new entry. |
| Open **Edit place** and save changes | `PATCH /places/:id` | The details and list reflect the updated entry. |
| Choose **Delete place**, then **Confirm delete** | `DELETE /places/:id` | The app returns to the list and the entry disappears. Choosing **Cancel** keeps it. |

### Forms and validation

Sign-in requires an email and password. Registration also requires a name, a valid email address that is available, and a password of 8 to 256 characters.

The add/edit form checks these fields before saving. The API also validates submitted data.

| Field | Rule |
| --- | --- |
| Place name | Required. After trimming spaces, the name must contain at least two characters. |
| Country | Required. A value containing only spaces is rejected. |
| Status | Select one of the three status buttons. |
| Date | Optional. The date picker supplies a calendar date in `YYYY-MM-DD` format. |

### Native device feature

In the add/edit form, **Use current location** asks for foreground location permission and reads the device's latitude and longitude. Use it while visiting a place to record where you stood. The coordinates appear in the form and become part of the entry when you choose **Save place**. If permission is denied or the request times out, you can still save the entry.

### Typical user flow

1. Create an account and open **Places → Add place**.
2. Enter Kyoto as the place name, Japan as the country and **Dream** as the status. Add a note about the film that inspired the trip, then choose **Save place**.
3. When you book the trip, open Kyoto, select **Edit place**, change the status to **Planned** and choose the date.
4. While in Kyoto, edit the entry again. Mark it **Visited**, add your impressions and use **Use current location** to save the coordinates. You can now find Kyoto under **Visited**.

### Errors and empty states

- Incorrect credentials or an email already in use produce a message on the account form.
- A loading indicator appears while Waymark checks the session or fetches places. If the server cannot be reached, choose **Try again**. If saving fails, the form keeps your input so you can retry.
- A new account sees **Your journal is empty.** A filter with no matches shows a message for that status. If a place ID cannot be found, **Back to places** returns you to the list.
