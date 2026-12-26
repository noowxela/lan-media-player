# Library

Library lists the MP3s stored on the phone. With no songs it shows 「No Songs Yet」 and an 「Import MP3s」 button.

## Sub-features

- `library-empty` shows the empty state and Import MP3s.
- `library-whats-new` shows the What's new sheet after an update; Continue closes it.
- `library-import` imports MP3s from Files (native only).
- `library-delete` swipe left to delete, long-press or Select for multi-select (native only).

## How to get to it (user POV)

- Open the app; Library is the first tab.

## Driving it with verify.mjs

Preconditions:

- Web export served at `http://127.0.0.1:4322`.

- **Open.** Run `node .cursor/skills/verify-lan-media-player/scripts/verify.mjs drive library`. The What's new sheet appears and is dismissed with Continue.
- **Empty state.** Heading `Library`, text `No Songs Yet`, button `Import MP3s` are visible.
- **Proof.** `/tmp/verify-lan-media-player-evidence/library/`.

## Gotchas

- The What's new sheet covers the page until Continue is tapped.
- Import opens a native document picker; not drivable on web.
