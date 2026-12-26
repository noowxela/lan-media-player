# Transfer

Transfer shares the phone over Wi-Fi. Host shows 「Share This Phone」 and Start Sharing. Join shows 「Join Another Phone」 with Address and PIN fields, Scan Code and Connect.

## Sub-features

- `transfer-host` shows the Host view and Start Sharing.
- `transfer-join` switches to Join with Address / PIN inputs.
- `transfer-share` starts the LAN server, shows QR + PIN, accepts computers (native only).

## How to get to it (user POV)

- Tap the Transfer tab, then Host or Join.

## Driving it with verify.mjs

Preconditions:

- Web export served; What's new dismissed.

- **Host.** Run `node .cursor/skills/verify-lan-media-player/scripts/verify.mjs drive transfer`. It taps `Transfer`; heading `Share This Phone` is visible.
- **Join.** It taps the `Join` tab; the Join view shows `Join Another Phone`, `Address`, `PIN`, `Connect`.
- **Proof.** `/tmp/verify-lan-media-player-evidence/transfer/` (`meta.json` has a Join excerpt).

## Gotchas

- Do not press Start Sharing on web to prove sharing: the LAN HTTP server uses `react-native-tcp-socket`, which is native.
