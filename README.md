# Wanderly — a travel planner built with React Native

Wanderly is a mobile travel companion: browse a curated guide of ten destinations, see how far
they are from where you are standing, and plan trips with dates, notes and photos. Everything is
stored on the device, so the app works with no connection at all.

Built for **COMP10013 Dynamic Web Technologies (CW01)** using React Native and Expo.

![Home screen](screenshots/01-home.png)

## What it does

- **Explore** — searchable guide of ten destinations with categories, ratings, curated highlights and practical detail (best season, daily budget, ideal stay).
- **Destination detail** — hero imagery, editorial copy, "don't miss" list and a local tip, with a one-tap route into the trip planner.
- **Near me** — uses the device GPS to rank every destination by distance, with coordinates, accuracy and reverse-geocoded city.
- **My trips** — create, read, update and delete trips. Each trip holds a destination, start date, length of stay, status, free-text notes and a photo gallery.
- **Photo memories** — capture with the camera or pick from the library; images are copied into the app's document directory so they survive restarts.
- **Profile** — travel stats, saved places, a live view of what is stored on the device, and a full data reset.

| Explore | Destination | Near me |
| --- | --- | --- |
| ![](screenshots/01-home.png) | ![](screenshots/02-destination.png) | ![](screenshots/10-nearby.png) |

| Trip form | Trip detail | My trips |
| --- | --- | --- |
| ![](screenshots/04-trip-form-filled.png) | ![](screenshots/07-trip-detail.png) | ![](screenshots/09-trips-after-reload.png) |

## Tech stack

| Layer | Choice | Why |
| --- | --- | --- |
| Runtime | Expo SDK 58 / React Native 0.88 | Runs in Expo Go with no native build, and gives access to device APIs |
| Language | JavaScript (ES2022) + JSX | No compile step, easy to read during the demonstration |
| Navigation | React Navigation 7 (native stack + bottom tabs) | Native transitions, nested navigators, custom floating tab bar |
| State | React Context + action functions | Small enough that Redux would be overhead |
| Persistence | `@react-native-async-storage/async-storage` | Key/value store that survives app restarts |
| Media | `expo-image`, `expo-image-picker`, `expo-file-system` | Cached images, camera/library access, durable photo files |
| Location | `expo-location` | Permission flow, GPS fix, reverse geocoding |
| Type | Manrope via `@expo-google-fonts/manrope` | Single type family with five weights |

## Getting started

### Prerequisites

- Node.js 20 or newer (developed on Node 22)
- npm 10+
- The **Expo Go** app on an Android or iOS phone (latest version, which supports SDK 58)
- Phone and computer on the same Wi-Fi network

### Install and run

```bash
git clone https://github.com/Jiej-eng/wanderly.git
cd wanderly
npm install
npx expo start
```

Scan the QR code with Expo Go (Android) or the Camera app (iOS). Press `a` in the terminal to open
an Android emulator instead, or `w` for a browser preview.

> The first launch downloads the JavaScript bundle. If the QR code cannot connect, run
> `npx expo start --tunnel` and scan again.

### Useful scripts

```bash
npm start          # Expo dev server
npm run android    # dev server + Android emulator/device
npm run ios        # dev server + iOS simulator (macOS only)
npm run web        # browser preview
```

### Permissions

The app asks for two permissions at the moment they are needed, never at launch:

| Permission | Used by | If denied |
| --- | --- | --- |
| Location (while using) | Near me | Screen explains the state and offers a retry / link to system settings |
| Camera | Add photo | Alert explains why, and the library option still works |
| Photo library | Add photo | Alert explains why, and the camera option still works |

Permission copy for standalone builds lives in `app.json` under `ios.infoPlist` and the
`expo-location` / `expo-image-picker` config plugins.

## Project structure

```
wanderly/
├── App.js                     # Fonts, providers, navigation container
├── app.json                   # Expo config, permissions, icon, splash
├── index.js                   # registerRootComponent
├── assets/
│   ├── destinations/          # 10 bundled destination photos (offline-safe)
│   ├── icon.png               # App icon
│   └── splash-icon.png
├── screenshots/               # Screens used in this README and the report
├── docs/
│   └── DEMO-SCRIPT.md         # Suggested five-minute demonstration flow
└── src/
    ├── components/            # Reusable presentation components
    │   ├── AppText.js         # Type scale
    │   ├── BottomTabBar.js    # Custom floating tab bar
    │   ├── Chip.js
    │   ├── DestinationCard.js # "featured" and "row" variants
    │   ├── EmptyState.js
    │   ├── IconButton.js
    │   ├── PressableScale.js  # Shared press animation
    │   ├── PrimaryButton.js
    │   ├── SectionHeader.js
    │   ├── StatusPill.js
    │   └── TripCard.js
    ├── context/
    │   └── TripsContext.js    # All user data + AsyncStorage persistence
    ├── data/
    │   └── destinations.js    # Static catalogue
    ├── hooks/
    │   └── useCurrentLocation.js
    ├── navigation/
    │   └── index.js           # Stack + tabs
    ├── screens/
    │   ├── ExploreScreen.js
    │   ├── DestinationScreen.js
    │   ├── NearbyScreen.js
    │   ├── TripsScreen.js
    │   ├── TripDetailScreen.js
    │   ├── TripFormScreen.js
    │   └── ProfileScreen.js
    ├── theme/
    │   └── index.js           # Colours, spacing, radii, shadows, fonts
    └── utils/
        ├── date.js            # Date keys, ranges, formatting
        ├── distance.js        # Haversine + distance formatting
        └── photos.js          # Copy picked images into documentDirectory
```

## Architecture

```
App.js
└── SafeAreaProvider
    └── TripsProvider            ← state + AsyncStorage
        └── NavigationContainer
            ├── Tabs              (Explore · Nearby · Trips · Profile)
            └── Stack             (Destination · TripDetail · TripForm modal)
```

**Data flow.** Screens never read or write storage directly. They call actions from
`useTrips()` (`addTrip`, `updateTrip`, `deleteTrip`, `addPhoto`, `removePhoto`,
`toggleFavourite`, `resetAll`). The provider keeps the list in React state, then mirrors it to
AsyncStorage in an effect whenever the list changes. On launch it hydrates once and only starts
writing after hydration, so an empty first render can never overwrite saved data.

**Trip record.**

```js
{
  id: 'trip_lq3k9f2a1',
  destinationId: 'santorini',
  startDate: '2026-12-05',   // local date key, avoids timezone drift
  nights: 5,
  status: 'planned',         // planned | ongoing | completed
  notes: 'Flight BA632 lands 14:10…',
  photos: ['file:///…/wanderly-photos/photo_lq3k9f2b.jpg'],
  createdAt: 1764950400000,
  updatedAt: 1764950400000
}
```

**Storage keys.**

| Key | Value |
| --- | --- |
| `wanderly/trips/v1` | JSON array of trips |
| `wanderly/favourites/v1` | JSON array of destination ids |

## Device APIs

### 1. Geolocation — `expo-location`

`src/hooks/useCurrentLocation.js` wraps the whole flow: hardware check, permission request,
a fresh GPS fix (falling back to a recent cached position), reverse geocoding and error states.
`NearbyScreen` then applies the Haversine formula to rank destinations and displays the raw
coordinates, accuracy and how recently the fix was taken.

### 2. Camera and photo library — `expo-image-picker`

`TripDetailScreen` requests permission when the user taps **Add photo**, offers camera or library,
then stores the image. `src/utils/photos.js` copies the file into
`FileSystem.documentDirectory/wanderly-photos` so the gallery is not broken when the OS clears its
cache — a common bug in student projects that only save the picker URI.

## Design notes

- Warm sand background (`#FAF7F1`) with deep pine (`#12574F`) and coral (`#EF7150`) accents; all imagery is full-bleed and rounded at 22–28 px.
- Type scale is centralised in `AppText` (display, title, h1–h3, body, small, caption, label) so hierarchy stays consistent.
- Motion is limited to two ideas: a spring "squish" on every pressable (`PressableScale`) and cross-fading images (`expo-image`).
- Empty, loading, denied and error states are designed, not afterthoughts — see the trips empty state, the location denied card and the search "no results" state.
- The floating tab bar leaves the content visible edge to edge and keeps 44 px+ touch targets.

## Manual test checklist

| # | Step | Expected |
| --- | --- | --- |
| 1 | Open Explore, search "Japan" | Kyoto remains; other cards disappear |
| 2 | Filter by "Beach" | Santorini and Amalfi Coast only |
| 3 | Open a destination, tap the heart | Heart fills; Profile → Saved places shows the card |
| 4 | Tap **Add to my trips**, pick dates, add a note, save | Trip appears in My trips and in the badge count |
| 5 | Open the trip, change status to Completed | Pill updates immediately |
| 6 | Edit notes, save | New text persists |
| 7 | Add a photo with the camera | Photo appears; badge count on card increases |
| 8 | Force-quit and reopen the app | Trip, notes, status and photos are all still there |
| 9 | Delete the photo, then the trip | Confirmation appears; item is removed |
| 10 | Near me → refresh | City, coordinates, accuracy and distance ranking update |

## Known limitations and next steps

- Destination content is a curated static catalogue; a production version would fetch it from an API and cache responses for offline use.
- Trips are per-device. Cloud sync (Firebase or a small Node API) and user accounts are the obvious next feature.
- There is no map view yet; `react-native-maps` would replace the distance list with pins and routes.
- Photos are stored as files but not compressed beyond the picker's `quality: 0.6`; a thumbnail pipeline would keep storage small.
- Dates are chosen from the next 21 days, which keeps the form simple but blocks logging older trips; a full calendar is the next iteration.

## Credits

- Destination photography: Unsplash and Tuchong stock libraries, bundled for educational use.
- Icons: Ionicons via `@expo/vector-icons`.
- Typeface: Manrope (SIL Open Font License).
- Built with [Expo](https://expo.dev) and [React Navigation](https://reactnavigation.org).

## License

MIT — see `LICENSE`.
