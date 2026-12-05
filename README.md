# Vehicle Service Reminder — Ionic app

The Ionic + Capacitor version of Vehicle Service Reminder. It runs in the browser and builds as a
native **Android** and **iOS** app. It uses the same Firebase project and data layout as the web app,
so the same vehicles show up in both.

## Features

- Google sign-in (popup on the web, native Google sign-in on Android/iOS)
- **Home**: summary tiles and a "Needs attention" list, most urgent first
- **Vehicles**: list with status per vehicle; swipe left to edit or delete; tap for details
- **Vehicle detail**: every check with status, progress bar and "Done" / "Renewed"; odometer
  update; service history with total cost
- **Phone reminders**: on Android/iOS the app schedules local notifications 15 days before, the
  day before and on each due date (9 AM), even when the app is closed. Toggle in Settings.
- Follows the phone's light / dark mode; iOS and Material (Android) styling
- Works offline (Firestore offline cache) and updates live across devices

Check rules and default intervals live in `src/lib/checks.js` (shared with the web app).

## Run in the browser

```
cp .env.example .env      # fill in the VITE_FIREBASE_* values (same as the web app)
npm install
npm run dev
```

Open http://localhost:5173. Add `localhost` to Firebase > Authentication > Settings >
Authorized domains if it isn't there.

## Build the Android / iOS app

Requirements: Android Studio (Android) and/or Xcode (iOS, macOS only).

1. **Add the native platforms** (once):
   ```
   npm install @capacitor/android @capacitor/ios
   npx cap add android
   npx cap add ios
   ```
2. **Set your app ID**: change `appId` in `capacitor.config.json` (e.g. `com.yourname.vsr`)
   *before* registering the apps in Firebase.
3. **Register the apps in Firebase** (Project settings > Your apps):
   - Android: add an Android app with the same package name, add your SHA-1 fingerprint
     (`cd android && ./gradlew signingReport`), download `google-services.json` to `android/app/`.
   - iOS: add an iOS app with the same bundle ID, download `GoogleService-Info.plist` and add it
     to `ios/App/App/` in Xcode. Add the `REVERSED_CLIENT_ID` from that file as a URL scheme
     (Xcode > App target > Info > URL Types).
   These files are git-ignored.
4. **Build and open**:
   ```
   npm run android   # builds, syncs and opens Android Studio
   npm run ios       # builds, syncs and opens Xcode
   ```
   Then run on a device or emulator from Android Studio / Xcode.

Native Google sign-in uses
[`@capacitor-firebase/authentication`](https://github.com/capawesome-team/capacitor-firebase/tree/main/packages/authentication);
see its docs if sign-in fails on a device (usually a missing SHA-1 or URL scheme).

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server in the browser |
| `npm run build` | Production web build into `dist/` |
| `npm run sync` | Build and copy into the native projects (`cap sync`) |
| `npm run android` / `npm run ios` | Sync and open the native IDE |

## Project structure

```
src/
  App.jsx                    auth gate, routes and bottom tabs
  main.jsx                   Ionic CSS and setup
  theme.css                  colours, light/dark, all custom styles
  pages/
    Login.jsx  Home.jsx  Vehicles.jsx  VehicleDetail.jsx  Settings.jsx
  components/
    VehicleFormModal.jsx     add / edit vehicle
    RecordCheckModal.jsx     "Done" / "Renewed" sheet
    StatusChip.jsx           Overdue / Due soon / OK / Not set
    SetupNeeded.jsx          shown when .env is missing values
  lib/
    firebase.js              Firebase init (native-safe auth persistence)
    auth.js                  Google sign-in for web and native
    data.jsx                 shared live vehicle data for all pages
    notifications.js         schedules phone reminders
    vehicles.js              Firestore reads and writes   (same as web app)
    checks.js  dates.js      check rules and date helpers (same as web app)
    summary.js               counts per status
```

## Troubleshooting

- **"Firebase is not configured"**: fill in `.env` and restart `npm run dev`.
- **Sign-in popup fails in the browser**: enable Google under Authentication > Sign-in method
  and add your domain under Authorized domains.
- **"Missing or insufficient permissions"**: publish the Firestore rules (`firestore.rules` in
  the web app repo); both apps share them.
- **No phone notifications**: allow notifications for the app in the phone's settings and make
  sure "Reminder notifications" is on in Settings. Android 13+ asks for permission on first use.
