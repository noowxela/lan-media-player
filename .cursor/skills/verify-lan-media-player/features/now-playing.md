# Now Playing

Now Playing shows the current track with seek slider, Previous / Play / Next and a repeat switch. With an empty library it shows 「Nothing Playing」 and disabled controls.

## Sub-features

- `player-empty` shows Nothing Playing and disabled Previous / Play / Next.
- `player-controls` play, pause, skip, seek, repeat (needs imported songs on a device).

## How to get to it (user POV)

- Tap the Now Playing tab.

## Driving it with verify.mjs

Preconditions:

- Web export served; What's new dismissed.

- **Open.** Run `node .cursor/skills/verify-lan-media-player/scripts/verify.mjs drive now-playing`. It taps the `Now Playing` tab and the URL becomes `/player`.
- **Empty player.** Heading `Nothing Playing`; buttons `Previous`, `Play`, `Next` are disabled; slider `Playback position` is present.
- **Proof.** `/tmp/verify-lan-media-player-evidence/now-playing/`.

## Gotchas

- Opening `/player.html` directly shows Unmatched Route; use `/player`.
