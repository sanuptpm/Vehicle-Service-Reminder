# Vehicle Service Reminder

Track service and document renewals for all your vehicles: general service, tyre air pressure,
pollution (PUC), insurance, wheel alignment and battery. Sign in with Google; your data is stored
in Firestore and syncs across devices.

## Features

- Google sign-in; each user sees only their own vehicles
- Dashboard with summary tiles (vehicles, overdue, due soon, all good)
- Add cars, bikes, scooters and other vehicles with registration number and odometer
- For each check, "Done" / "Renewed" records the date, odometer, cost and a note, and fills in the
  next due date (and next due km for service and alignment) from the usual interval
- Status per check: **Overdue**, **Due soon** (within 15 days or 500 km), **OK**, **Not set**,
  with a progress bar showing how far through its interval each check is (by time or km,
  whichever is further along)
- "Needs attention" list across all vehicles, most urgent first
- Optional browser notification when you open the app and something needs attention
- Quick odometer update from each vehicle card
- History timeline of everything done per vehicle, with total cost
- Works offline (Firestore offline cache) and updates live on every device
- Responsive: works on phones (from 320px wide), tablets and desktop; forms open as bottom
  sheets on mobile

Default intervals (editable each time you record a check) are in `src/lib/checks.js`.

## Tech stack

- [React 19](https://react.dev) + [Vite](https://vite.dev)
- [Tailwind CSS v4](https://tailwindcss.com) (theme in `src/index.css`, Inter font from Google Fonts)
- [Firebase](https://firebase.google.com): Authentication (Google) and Cloud Firestore

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the dev server at http://localhost:5173 |
| `npm run build` | Production build into `dist/` |
| `npm run preview` | Serve the production build locally |

## Setup

1. **Create a Firebase project** at https://console.firebase.google.com
2. **Add a web app**: Project settings > Your apps > Web (`</>`). Copy the config values.
3. **Turn on Google sign-in**: Build > Authentication > Get started > Sign-in method > Google > Enable.
4. **Create the database**: Build > Firestore Database > Create database (production mode).
5. **Set the security rules**: paste `firestore.rules` into Firestore > Rules and publish,
   or run `npx firebase-tools deploy --only firestore:rules`.
6. **Configure the app**:
   ```
   cp .env.example .env
   # fill in VITE_FIREBASE_API_KEY, VITE_FIREBASE_AUTH_DOMAIN, VITE_FIREBASE_PROJECT_ID, VITE_FIREBASE_APP_ID
   npm install
   npm run dev
   ```
   Open http://localhost:5173 and sign in with Google.

   The values come from the `firebaseConfig` object Firebase shows for your web app
   (`apiKey`, `authDomain`, `projectId`, `appId`). They are public by design; your data is
   protected by `firestore.rules`. `.env` is git-ignored.

## Deploy (GitHub Pages)

Every push to `main` builds the app and publishes it with GitHub Actions
(`.github/workflows/deploy.yml`) to `https://<user>.github.io/<repo>/`.

One-time setup in the GitHub repo:

1. **Settings > Pages > Build and deployment > Source**: choose **GitHub Actions**.
2. **Settings > Secrets and variables > Actions > New repository secret**: add
   `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID` and
   `VITE_FIREBASE_APP_ID` with the same values as your `.env`.
3. In Firebase, **Authentication > Settings > Authorized domains**: add `<user>.github.io`.
4. Re-run the workflow (**Actions > Deploy to GitHub Pages > Run workflow**) or push a commit.

## Deploy (Firebase Hosting)

```
npm run build
npx firebase-tools login
npx firebase-tools use --add      # pick your project
npx firebase-tools deploy --only hosting,firestore:rules
```

If you host somewhere else, add that domain under Authentication > Settings > Authorized domains.

## Project structure

```
src/
  App.jsx                    app shell: setup / login / dashboard, summary tiles
  index.css                  Tailwind import, theme, background, animations
  components/
    Login.jsx                sign-in screen
    SetupNeeded.jsx          shown when .env is missing values
    Attention.jsx            "Needs attention" list + browser notification
    VehicleCard.jsx          one vehicle: checks, progress bars, odometer, history
    History.jsx              history timeline for a vehicle
    VehicleForm.jsx          add / edit vehicle
    RecordCheckForm.jsx      "Done" / "Renewed" form for a check
    Modal.jsx                dialog / bottom sheet, shared form and button styles
    StatusBadge.jsx          Overdue / Due soon / OK / Not set pill
  lib/
    firebase.js              Firebase init from .env
    auth.js                  Google sign-in hooks
    vehicles.js              Firestore reads and writes
    checks.js                check definitions, intervals, status and progress logic
    dates.js                 local-date helpers (YYYY-MM-DD)
```

## Troubleshooting

- **"Firebase is not configured"**: one or more `VITE_FIREBASE_*` values in `.env` are empty.
  Fill them in and **restart** `npm run dev` (Vite only reads `.env` at startup).
- **Sign-in popup fails or closes immediately**: check that Google is enabled under
  Authentication > Sign-in method, and that the domain you are using is listed under
  Authentication > Settings > Authorized domains (`localhost` is there by default).
- **"Missing or insufficient permissions"**: the Firestore rules from `firestore.rules`
  have not been published yet.
- **Notifications don't appear**: click "Enable alerts" and allow notifications for the site in
  your browser. They show once per browser session when something is overdue or due soon.

## Data model

```
users/{uid}/vehicles/{vehicleId}
  name, regNo, type, odometer, createdAt
  checks: { service: { lastDate, lastKm, dueDate, dueKm, note }, insurance: {...}, ... }

users/{uid}/vehicles/{vehicleId}/history/{entryId}
  check, date, km, cost, note, createdAt
```
