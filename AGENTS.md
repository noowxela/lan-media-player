# Expo HAS CHANGED

Read the exact versioned docs at https://docs.expo.dev/versions/v57.0.0/ before writing any code.

## Rules

| Rule | Enforced by |
| --- | --- |
| TypeScript compiles. | `.github/workflows/ci.yml` step `Typecheck` (`npx tsc --noEmit`) |
| The JS bundles for iOS and for web. | `.github/workflows/ci.yml` steps `Bundle for iOS` and `Bundle for web` |
| UI changes are proven by driving the web export with evidence; native-only behaviour is reported as unverified, not assumed. | `.cursor/skills/verify-lan-media-player/SKILL.md` |
| Do not add `expo-image-manipulator` or `expo-video-thumbnails` to `plugins` in `app.json` (no config plugin; prebuild crashes). | judgment call, documented in `README.md` |
