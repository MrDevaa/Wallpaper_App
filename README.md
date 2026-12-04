<div align="center">

# Wallpaperio

**Every wallpaper has a story.**

A mobile app for browsing, searching and downloading wallpapers, in the spirit of Pinterest.
Images come from the [Pixabay API](https://pixabay.com/api/docs/).

![Expo SDK 58](https://img.shields.io/badge/Expo-SDK%2058-000020?logo=expo&logoColor=white)
![React Native 0.88](https://img.shields.io/badge/React%20Native-0.88-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-strict-3178C6?logo=typescript&logoColor=white)
![Platforms](https://img.shields.io/badge/platforms-Android%20%7C%20iOS%20%7C%20Web-lightgrey)

</div>

---

## Table of contents

- [Screenshots](#screenshots)
- [Features](#features)
- [Tech stack](#tech-stack)
- [Architecture](#architecture)
- [Project structure](#project-structure)
- [Getting started](#getting-started)
- [Scripts](#scripts)
- [Pixabay API](#pixabay-api)
- [Testing and quality](#testing-and-quality)
- [Troubleshooting](#troubleshooting)
- [Changelog](#changelog)
- [Resources](#resources)
- [Author](#author)

---

## Screenshots

| Welcome | Home | Search |
| :---: | :---: | :---: |
| <img src="docs/screenshots/welcome.jpg" width="230" alt="Welcome screen" /> | <img src="docs/screenshots/home.jpg" width="230" alt="Home screen with the masonry grid" /> | <img src="docs/screenshots/search.jpg" width="230" alt="Search results for mountain lake" /> |

| Filters | Filtered results | Preview |
| :---: | :---: | :---: |
| <img src="docs/screenshots/filters.jpg" width="230" alt="Filters bottom sheet" /> | <img src="docs/screenshots/filtered.jpg" width="230" alt="Results with active filter chips" /> | <img src="docs/screenshots/preview.jpg" width="230" alt="Full-screen preview with download and share" /> |

---

## Features

- **Masonry grid** that keeps each image's aspect ratio, with infinite scroll and pull-to-refresh
- **Search** with a 400 ms debounce (starts at 3 characters)
- **20 categories**: backgrounds, nature, animals, travel, music…
- **Filters** in a bottom sheet: order (popular / latest), orientation, image type and 12 colors.
  Selections are only applied when you tap **Apply**, and each active filter shows as a removable chip.
- **Full-screen preview** in high resolution, with the photographer's name and a link to the Pixabay page
- **Download** the wallpaper to the phone's gallery
- **Share** the image through the native share sheet
- **Responsive**: 2 columns on phones, 3 on tablets, 4 on large screens; adapts to rotation
- **Clear states**: loading, empty results, and errors with a **Try again** button
- **Respects Pixabay's rules**: 24 h cache, safe search, page limit and attribution

---

## Tech stack

| Area | Technology |
| --- | --- |
| Framework | [Expo SDK 58](https://docs.expo.dev/), React Native 0.88, React 19.3 with the React Compiler |
| Language | TypeScript (strict mode) |
| Navigation | [Expo Router](https://docs.expo.dev/router/introduction/) (file-based routes, typed routes) |
| Data fetching | [TanStack Query v5](https://tanstack.com/query/latest) (`useInfiniteQuery`) + native `fetch` |
| Grid | [FlashList v2](https://shopify.github.io/flash-list/) in `masonry` mode |
| Animations and gestures | Reanimated 4, Gesture Handler 3 |
| UI | [@gorhom/bottom-sheet v5](https://gorhom.dev/react-native-bottom-sheet/), expo-image, expo-blur, expo-linear-gradient, @expo/vector-icons |
| Device features | expo-file-system, expo-media-library, expo-sharing, expo-haptics, expo-web-browser |
| Quality | ESLint (`eslint-config-expo`), Jest (`jest-expo`) |

---

## Architecture

```mermaid
flowchart LR
    subgraph Screens["Screens (src/app)"]
        W["Welcome<br/>index.tsx"] --> H["Home<br/>home/index.tsx"]
        H --> P["Preview<br/>home/image.tsx"]
    end

    H -- "q, category, filters" --> Q["useWallpapers<br/>TanStack Query"]
    Q -- "page by page" --> A["Pixabay client<br/>api/pixabay.ts"]
    A -- "HTTPS" --> X[("pixabay.com/api")]
    Q -. "24 h cache" .-> Q

    P --> D["saveWallpaper / shareWallpaper<br/>lib/wallpaper-actions.ts"]
    D --> F["expo-file-system<br/>(download to cache)"]
    F --> G["expo-media-library<br/>(gallery)"]
    F --> S["expo-sharing<br/>(share sheet)"]
```

- **Screens** only handle display and user input. The search, category and filters live in the home screen's state.
- **`useWallpapers`** turns that state into a React Query key. When the search or a filter changes, the query key changes too, so the first page is fetched again. Scrolling to the end of the list fetches the next page.
- **`api/pixabay.ts`** builds the URL with the exact parameter names Pixabay expects, and turns HTTP errors into readable messages.
- **`lib/wallpaper-actions.ts`** downloads the large image into the app cache, then saves it to the gallery or opens the share sheet.

---

## Project structure

```
wallpaperApp/
├── src/
│   ├── app/                      # Screens (Expo Router: one file = one route)
│   │   ├── _layout.tsx           # Providers (gestures, React Query, bottom sheet) + stack
│   │   ├── index.tsx             # Welcome screen
│   │   └── home/
│   │       ├── index.tsx         # Grid, search, categories, filters
│   │       └── image.tsx         # Full-screen preview, download, share
│   ├── api/
│   │   └── pixabay.ts            # Typed Pixabay client and filter values
│   ├── components/
│   │   ├── active-filters.tsx    # Removable filter chips
│   │   ├── categories.tsx        # Horizontal category list
│   │   ├── filters-modal.tsx     # Filters bottom sheet
│   │   ├── image-card.tsx        # Grid card
│   │   ├── search-bar.tsx        # Search field
│   │   └── toast.tsx             # Confirmation / error message
│   ├── hooks/
│   │   ├── use-debounced-value.ts
│   │   └── use-wallpapers.ts     # Paginated query + de-duplication
│   ├── lib/
│   │   ├── layout.ts             # Columns, card sizes, responsive helpers
│   │   └── wallpaper-actions.ts  # Download to gallery and share
│   ├── constants/
│   │   └── theme.ts              # Colors, radii, font weights, color swatches
│   └── __tests__/                # Unit tests
├── assets/images/                # Welcome image, app icons, splash screen
├── docs/screenshots/             # Images used in this README
├── app.json                      # Expo configuration (name, icons, permissions)
├── .env.example                  # Template for the API key
└── package.json
```

---

## Getting started

### Prerequisites

| Tool | Version | Notes |
| --- | --- | --- |
| [Node.js](https://nodejs.org/) | **22.13 or later** (LTS recommended) | Expo SDK 58 refuses older versions |
| [Expo Go](https://expo.dev/go) | latest | On your phone: [Android](https://play.google.com/store/apps/details?id=host.exp.exponent) / [iOS](https://apps.apple.com/app/expo-go/id982107779) |
| Expo account | free | Create one at [expo.dev/signup](https://expo.dev/signup) |
| Pixabay API key | free | Get one at [pixabay.com/api/docs](https://pixabay.com/api/docs/) (sign in, the key appears on the page) |

### 1. Install

```bash
git clone https://github.com/<your-username>/wallpaperApp.git
cd wallpaperApp
npm install
```

### 2. Add your Pixabay key

Copy the template and put your key in it:

```bash
cp .env.example .env
```

```bash
# .env
EXPO_PUBLIC_PIXABAY_API_KEY=your_pixabay_api_key
```

> `.env` is ignored by git, so your key is never committed.
> Variables that start with `EXPO_PUBLIC_` are built into the app, so anyone with the app can read them.
> That is fine for a free Pixabay key, but never put a private secret there.

### 3. Sign in to Expo

Expo Go only opens a development project when **the computer and the phone use the same Expo account**.

```bash
npx expo login
```

Then sign in with the same account in the Expo Go app on your phone.

### 4. Run the app

```bash
npx expo start
```

- **Android**: open Expo Go and scan the QR code shown in the terminal.
- **iOS**: scan the QR code with the Camera app.
- **Web**: press `w` in the terminal.

The phone and the computer must be on the same Wi-Fi network. If they are not, use `npx expo start --tunnel`.

### Optional: native build

Expo Go is enough for development. A native build is only needed to publish the app, or to get full gallery access on Android:

- **Locally**: install [Android Studio](https://developer.android.com/studio) (Android SDK + emulator), then run `npx expo run:android`. On macOS with Xcode: `npx expo run:ios`.
- **In the cloud, without Android Studio**: use [EAS Build](https://docs.expo.dev/build/setup/) with `npx eas-cli@latest build --platform android`. The first run asks a few questions and creates `eas.json`.

---

## Scripts

| Command | Description |
| --- | --- |
| `npm start` | Start the Expo dev server (QR code for Expo Go) |
| `npm run android` | Start and open on a connected Android device or emulator |
| `npm run ios` | Start and open on the iOS simulator (macOS) |
| `npm run web` | Start and open in the browser |
| `npm run lint` | Check the code with ESLint |
| `npm run typecheck` | Check types with TypeScript |
| `npm test` | Run the unit tests |

---

## Pixabay API

The client lives in [`src/api/pixabay.ts`](src/api/pixabay.ts). Endpoint used: `GET https://pixabay.com/api/`.

| Parameter | Value in the app |
| --- | --- |
| `key` | `EXPO_PUBLIC_PIXABAY_API_KEY` |
| `q` | Search text (3 characters minimum) |
| `category` | One of the 20 categories |
| `order` | `popular` or `latest` |
| `orientation` | `horizontal` or `vertical` |
| `image_type` | `photo`, `illustration` or `vector` |
| `colors` | `red`, `orange`, `yellow`, `green`, `turquoise`, `blue`, `lilac`, `pink`, `gray`, `black`, `brown`, `white` |
| `safesearch` | Always `true` |
| `per_page` / `page` | 30 images per page |

Pixabay rules the app follows:

- **Rate limit**: 100 requests per 60 seconds. Responses are cached for 24 hours, so going back to a search does not call the API again.
- **Pagination**: only the first 500 results (`totalHits`) of a search can be paged through. The app stops loading pages at that limit instead of triggering an HTTP 400 error.
- **Attribution**: the grid shows "Images provided by Pixabay", and the preview shows the photographer's name with a link to the image page.

---

## Testing and quality

```bash
npm test            # Jest unit tests
npm run typecheck   # TypeScript, strict mode
npm run lint        # ESLint
npx expo-doctor     # Checks Expo dependencies and configuration
```

The tests in `src/__tests__/` cover the URL builder (parameter names, encoding, empty values, missing key) and the layout helpers (column count, card height, image fitting).

---

## Troubleshooting

| Problem | Solution |
| --- | --- |
| `Node.js (v20…) is outdated and unsupported` | Install Node.js 22.13 or later. On Windows: `winget install OpenJS.NodeJS.LTS`, then open a new terminal. |
| Expo Go says *"you need to be signed in to Expo Go and Expo CLI"* | Run `npx expo login` on the computer and sign in to Expo Go with the same account. Check with `npx expo whoami`. |
| `Port 8081 is being used by another process` | Another dev server is already running. Stop it, or run `npx expo start --port 8082`. |
| `'adb' is not recognized` / `Failed to resolve the Android SDK path` | `expo run:android` needs Android Studio. Use `npx expo start` with Expo Go instead, or install Android Studio. |
| Expo Go cannot reach the project | Put the phone and the computer on the same Wi-Fi, allow Node.js through the Windows firewall, or use `npx expo start --tunnel`. |
| `Missing Pixabay API key` | Create `.env` from `.env.example`, then restart the dev server. |
| `Too many requests` | The 100 requests per minute limit was reached. Wait a minute. |
| Download may fail on Android in Expo Go | Expo Go limits gallery access on Android. Use a native build (see above). |

---

## Changelog

### v2.0.0 (2026): full refactor

- Migrated from Expo SDK 50 / React Native 0.73 / JavaScript to Expo SDK 58 / React Native 0.88 / TypeScript (strict)
- New `src/` structure, with separate API, hooks, components and helpers
- TanStack Query replaces the hand-written pagination; axios and lodash removed
- FlashList v2 grid is now the main list, so only visible images are rendered
- New preview screen with download, share, haptic feedback and photographer credit
- Fixed bugs: the "Type" filter sent the wrong parameter (`type` instead of `image_type`), two misspelled categories (`buildings`, `business`), and the API key was hard-coded in the source
- ESLint, TypeScript checks and unit tests added

### v1.0.0 (2024)

- First version: welcome screen, image grid, categories, search and filters

---

## Resources

- [Pixabay API documentation](https://pixabay.com/api/docs/)
- [Expo documentation](https://docs.expo.dev/) and [Expo Router](https://docs.expo.dev/router/introduction/)
- [TanStack Query](https://tanstack.com/query/latest)
- [FlashList](https://shopify.github.io/flash-list/)
- [React Native Reanimated](https://docs.swmansion.com/react-native-reanimated/)
- [Bottom Sheet](https://gorhom.dev/react-native-bottom-sheet/)
- [Expo icons directory](https://icons.expo.fyi/)

---

## Author

Made by **Deva**.

Images and photos: © their authors, provided by [Pixabay](https://pixabay.com/) under the [Pixabay Content License](https://pixabay.com/service/license-summary/).
