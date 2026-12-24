import { useId } from 'react';
import { View } from 'react-native';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';

/** Top and bottom of each cover. Dark enough for the white bars to stand out in both appearances. */
const PALETTES = [
  ['#3fa0ff', '#0062ce'],
  ['#5e8bff', '#3a3fc4'],
  ['#9a7bff', '#5b2fb8'],
  ['#e07bd0', '#9b2a86'],
  ['#ff7f8f', '#b8264a'],
  ['#ff9a5c', '#c2461a'],
  ['#38bfa5', '#0d7364'],
  ['#35b6d6', '#0b6690'],
] as const;

const BARS = 9;
const BAR_WIDTH = 4.6;
const STEP = 7.6;
const FIRST_X = 50 - ((BARS - 1) * STEP) / 2;

function hash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  }
  // Final mix, so that titles that differ in one character still look different.
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  h = Math.imul(h ^ (h >>> 13), 3266489909);
  return (h ^ (h >>> 16)) >>> 0;
}

/**
 * Cover for MP3s without artwork: the track name picks the color and draws its own sound bars, so the same
 * song looks the same in the library and in Now Playing.
 */
export function TrackArtwork({ name, size, radius }: { name: string; size: number; radius: number }) {
  const id = `cover${useId().replace(/[^a-zA-Z0-9]/g, '')}`;
  const seed = hash(name);
  const [top, bottom] = PALETTES[seed % PALETTES.length];
  let bits = seed;
  return (
    <View
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
      style={{ width: size, height: size, borderRadius: radius, overflow: 'hidden' }}>
      <Svg width="100%" height="100%" viewBox="0 0 100 100">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor={top} />
            <Stop offset="1" stopColor={bottom} />
          </LinearGradient>
        </Defs>
        <Rect width={100} height={100} fill={`url(#${id})`} />
        {Array.from({ length: BARS }, (_, i) => {
          bits = Math.imul(bits, 1103515245) + 12345;
          const height = 8 + (((bits >>> 16) & 0xff) / 255) * 54;
          return (
            <Rect
              key={i}
              x={FIRST_X + i * STEP - BAR_WIDTH / 2}
              y={50 - height / 2}
              width={BAR_WIDTH}
              height={height}
              rx={BAR_WIDTH / 2}
              fill="#ffffff"
              fillOpacity={0.92}
            />
          );
        })}
      </Svg>
    </View>
  );
}
