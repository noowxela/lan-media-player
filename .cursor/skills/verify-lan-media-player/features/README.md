# lan-media-player verification map

Maintained source for verifying user-facing behaviour of Music Player. The automated harness drives the Expo web export, a stand-in for the iOS app.

## Baseline preconditions

- `launch` serves the web export at `http://127.0.0.1:4322`; `doctor` passes.
- Fresh browser context per drive, 420×860. Dismiss the What's new sheet with 「知道了 · Continue」.

## Proof and skip reporting

- Capture the action and resulting state.
- Native-only journeys are listed as unverified, not reported as verified through the web stand-in.

## Features

- [Library](./library.md): empty library, Import MP3s, What's new sheet.
- [Now Playing](./now-playing.md): empty player and disabled controls.
- [Transfer](./transfer.md): Host and Join views.
- [Tab navigation](./tabs.md): bottom tabs, including the Settings limitation on web.
