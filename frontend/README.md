# Up4Grabs Frontend (Expo App)

This directory contains the React Native / Expo frontend for [Up4Grabs](../README.md).

---

## Features covered by the frontend

- **Browse nearby items**
  - Home screen shows "Free items near you" and "Recently posted" sections powered by Supabase APIs.
- **Post an item to give away**
  - Flow to upload photos, choose category (Shopify taxonomy), set condition and pickup instructions.
- **Search and filter**
  - Keyword search plus category filters to narrow results.
- **Claim items**
  - Claim button on listing detail screen, integrated with the backend claims API.
- **Authentication**
  - Email/password login and signup, with session persistence.

Example screenshots:

<p align="center">
  <img src="./assets/screenshots/home1.png" alt="Home screen (nearby listings)" width="25%"/>
  <img src="./assets/screenshots/home2.png" alt="Home screen (recent listings)" width="25%"/>
</p>

---

## Tech stack

- **Framework**: React Native with [Expo](https://expo.dev)
- **Language**: TypeScript
- **Routing**: `expo-router`
- **Backend**: Supabase (see `supabase/readme.md` for API docs)
- **Testing**: Jest, React Native Testing Library

Directory highlights:

- `app/` – screens, routes and UI components
- `lib/` – Supabase client and auth context
- `assets/` – icons, splash screen and screenshots
- `frontend-test-guide.md` – detailed testing guide for the homepage

---

## Prerequisites

- Node.js **18+**
- npm (or Yarn)
- Expo CLI (via `npx` or global install)
- Android Studio or Xcode if you want to run emulators / simulators

You should also have a Supabase project and environment variables configured (see `.env` or Expo config used in `lib/supabase.ts`).

---

## Getting started

From the repository root:

```bash
cd frontend
npm ci          # or npm install
npx expo start
```

In the Expo CLI output you can choose to open the app in:

- an Android emulator
- an iOS simulator
- a physical device using the Expo Go app
- a custom development build

You can start developing by editing files under the `app/` directory. This project uses file based routing via `expo-router`.

---

## Environment configuration

The frontend expects the Supabase URL and anon key to be available at runtime. In development these are usually provided via Expo env:

- `EXPO_PUBLIC_SUPABASE_URL`
- `EXPO_PUBLIC_SUPABASE_ANON_KEY`

Check `lib/supabase.ts` for how these are read. When tests run, these are set in `jest.setup.js`.

---

## Testing

The frontend has a Jest test suite configured for the homepage (`app/__tests__/index.test.tsx`) and supporting infrastructure.

Key config files:

- `jest.config.js`
- `jest.setup.js`
- `babel.config.js`
- `__mocks__/fileMock.js`

Common commands:

```bash
# from frontend/
npm test              # run all tests
npm run test:watch    # watch mode
npm run test:coverage # with coverage
```

For more detail on test coverage, mocks and troubleshooting, see `frontend/frontend-test-guide.md`.
