# Tab navigation

The bottom tabs switch between Library, Now Playing, Transfer and Settings.

## Sub-features

- `tabs-switch` moves between Library, Now Playing and Transfer.
- `tabs-settings` opens Settings (works on iOS; blank on the web export).

## How to get to it (user POV)

- The bottom tab bar.

## Driving it with verify.mjs

Preconditions:

- Web export served; What's new dismissed.

- **Switch.** Run `node .cursor/skills/verify-lan-media-player/scripts/verify.mjs drive tabs`. It taps Now Playing (`/player`), Transfer (`/transfer`), Library (`/`).
- **Settings.** It taps Settings and records the URL and visible text length. On the web export the page is blank and returns to `/`; `meta.json` has `settingsBlankOnWeb: true`.
- **Proof.** `/tmp/verify-lan-media-player-evidence/tabs/`.

## Gotchas

- A blank Settings page on web is a web-stand-in limitation (`expo-file-system`), not proof that Settings is broken on iOS. Verify Settings on an iOS dev build.
