---
name: verify-lan-media-player
description: "Build the lan-media-player Expo app as a web export, serve it on an isolated port, and drive Library, Now Playing and Transfer in a phone-sized browser to prove UI behaviour. Use after changing lan-media-player screens or before opening a PR."
---

# Verify lan-media-player

lan-media-player (Music Player) is an Expo SDK 57 iOS app: Library (import/play/delete MP3s), Now Playing, Transfer (host a PIN-protected LAN share on port 8765, or join another phone) and Settings. It needs a native development build on iOS; Expo Go is not enough. On this box there is no iOS simulator, so this skill drives the **web export** (`npx expo export --platform web`) as a stand-in. Library, Now Playing and Transfer render on web. Settings renders blank on web (`expo-file-system` throws `this.validatePath is not a function`), and native pieces (media library import, TCP LAN server, background audio, widgets, calendar) cannot run on web.

Run from the repo root:

```bash
node .cursor/skills/verify-lan-media-player/scripts/verify.mjs launch
node .cursor/skills/verify-lan-media-player/scripts/verify.mjs doctor
node .cursor/skills/verify-lan-media-player/scripts/verify.mjs drive library
node .cursor/skills/verify-lan-media-player/scripts/verify.mjs drive now-playing
node .cursor/skills/verify-lan-media-player/scripts/verify.mjs drive transfer
node .cursor/skills/verify-lan-media-player/scripts/verify.mjs drive tabs
node .cursor/skills/verify-lan-media-player/scripts/verify.mjs cleanup
```

The harness is Playwright with headless Chrome. If Playwright is missing, run `npm i --no-save playwright` or set `PLAYWRIGHT=/abs/path/to/playwright/index.mjs`.

## Launch

`launch` runs `npm ci` if needed, exports the web build to `/tmp/verify-lan-media-player-run/web`, and serves it with `scripts/static-server.mjs` on `127.0.0.1:4322` (`VERIFY_PORT` moves it). The server maps extensionless routes to `.html` (`/player` → `player.html`); plain `python3 -m http.server` returns 404 for those routes. Ready means `GET /` and `GET /transfer` return 200. Pid and port go to `/tmp/verify-lan-media-player-run/run.json`, logs to `server.log`. It refuses to start when a recorded pid is alive or the port is taken by something else; do not kill a process this run did not start.

## Doctor

`doctor` is read-only: `run.json` exists, its pid is alive, its port equals `VERIFY_PORT`, and `/`, `/player`, `/transfer` return 200.

## Drive

`drive <feature>` uses a fresh 420×860 browser context. A 「本次更新 · What's new」 sheet opens on first load; drives dismiss it with 「知道了 · Continue」. Features: `library`, `now-playing`, `transfer`, `tabs`. Bottom tabs are links named `Library`, `Now Playing`, `Transfer`, `Settings`.

## Evidence

Each drive writes `page.png`, `aria.txt` and `meta.json` to `/tmp/verify-lan-media-player-evidence/<feature>/` (override with `VERIFY_EVIDENCE`). `meta.json` records the action and marks the target as the web export. Page errors `Minified React error #419` and `this.validatePath is not a function` appear on web because of static rendering plus native file-system modules; they do not stop Library, Now Playing or Transfer from rendering.

## Cleanup

`cleanup` stops only the recorded server process group and deletes `/tmp/verify-lan-media-player-run/`. Evidence stays in `/tmp/verify-lan-media-player-evidence/`.

## Helpers

- `scripts/verify.mjs`: launch, doctor, drive, cleanup.
- `scripts/static-server.mjs`: static server with extensionless routes, started by `launch`.

## Unverified on this target (need an iOS dev build)

- Settings screen (blank on web).
- Importing MP3s from Files, playback, lock-screen audio, swipe-to-delete, multi-select.
- Starting the LAN share, PIN/accept flow, the computer LAN page, join/download between devices.
- Home Screen widget, calendar reminders, background sharing.
