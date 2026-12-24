import '@/global.css';

import { Platform } from 'react-native';

/**
 * Colors are named by role, following Apple's semantic names, with a light and a dark value each.
 * Every text color reaches 4.5:1 on `background` and `surface`; white reaches 4.5:1 on the `*Fill` colors.
 * `accent` is the blue of the app icon and the only brand color: use it for actions and the current selection.
 */
export const Colors = {
  light: {
    /** Primary text. */
    text: '#000000',
    textSecondary: '#6a6a70',
    /** Screen background behind grouped sections. */
    background: '#f2f2f7',
    /** Section and row background. */
    surface: '#ffffff',
    surfacePressed: '#e5e5ea',
    separator: '#d1d1d6',
    /** Neutral control background: secondary buttons, segmented control track, unselected chips. */
    fill: '#e6e6eb',
    segmentSelected: '#ffffff',
    accent: '#0062ce',
    accentFill: '#0071ec',
    destructive: '#c9201a',
    destructiveFill: '#de332a',
    successFill: '#1f7a35',
    neutralFill: '#636366',
  },
  dark: {
    text: '#ffffff',
    textSecondary: '#a1a1a8',
    background: '#000000',
    surface: '#1c1c1e',
    surfacePressed: '#2c2c2e',
    separator: '#38383a',
    fill: '#2c2c2e',
    segmentSelected: '#636366',
    accent: '#3f9eff',
    accentFill: '#0974df',
    destructive: '#ff6961',
    destructiveFill: '#d83b31',
    successFill: '#1f7a35',
    neutralFill: '#636366',
  },
} as const;

export type ThemeColor = keyof typeof Colors.light & keyof typeof Colors.dark;

export const Fonts = Platform.select({
  ios: {
    /** iOS `UIFontDescriptorSystemDesignDefault` */
    sans: 'system-ui',
    /** iOS `UIFontDescriptorSystemDesignSerif` */
    serif: 'ui-serif',
    /** iOS `UIFontDescriptorSystemDesignRounded` */
    rounded: 'ui-rounded',
    /** iOS `UIFontDescriptorSystemDesignMonospaced` */
    mono: 'ui-monospace',
  },
  default: {
    sans: 'normal',
    serif: 'serif',
    rounded: 'normal',
    mono: 'monospace',
  },
  web: {
    sans: 'var(--font-display)',
    serif: 'var(--font-serif)',
    rounded: 'var(--font-rounded)',
    mono: 'var(--font-mono)',
  },
});

export const Spacing = {
  half: 2,
  one: 4,
  two: 8,
  three: 16,
  four: 24,
  five: 32,
  six: 64,
} as const;

export const Radius = {
  small: 8,
  medium: 12,
  large: 20,
} as const;

/** Smallest comfortable touch target (HIG: 44 by 44 pt). */
export const MinTouch = 44;

export const BottomTabInset = Platform.select({ ios: 50, android: 80, web: 64 }) ?? 0;
export const MaxContentWidth = 800;
