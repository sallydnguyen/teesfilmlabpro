# Tee's Lab Pro

A mobile-first film camera and private on-device photo lab. The app opens to a live camera screen, applies locally processed film looks, supports a two-frame Half Frame mode, and keeps the roll in IndexedDB on this device.

## Run locally

1. Install Node.js 20 or newer.
2. Run `npm install` once.
3. Run `npm run dev` and open `http://127.0.0.1:4173` to use the app locally. The local server is needed for browser camera access; opening `index.html` directly only previews the interface.
4. Run `npm run cap:sync` when preparing native Android or iOS project files.

The iOS shell is in `ios/`. Android can be added with `npm run cap:add:android` after Android Studio/SDK is installed. iOS native builds require macOS and Xcode.

## Privacy

The app has no sign-in, analytics, cloud photo storage, Google Sheet, or Gist sync. The roll is stored in browser/device IndexedDB. Native iOS save uses the Photos library plugin and creates a `Tee's Lab Pro` album. In a mobile browser, use the system share sheet and choose Save Image. Device-level iCloud Photos or Google Photos settings are outside the app's control.

## Project files

- `index.html`, `styles.css`, `src/`: application UI and offline image logic.
- `scripts/sync-www.mjs`: copies static app assets into Capacitor's `www/` directory.
- `ios/`: existing iOS container and Photos album bridge.
- `assets/`: local logo, font and retained legacy assets; the new app does not fetch runtime libraries from a CDN.
