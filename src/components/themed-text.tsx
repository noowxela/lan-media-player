import { Platform, StyleSheet, Text, type TextProps } from 'react-native';

import { Fonts, ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** The iOS Dynamic Type styles at the default size. Text keeps scaling with the system setting. */
export type TextStyleName =
  | 'largeTitle'
  | 'title2'
  | 'title3'
  | 'headline'
  | 'body'
  | 'subhead'
  | 'footnote'
  | 'caption'
  | 'code';

export type ThemedTextProps = TextProps & {
  type?: TextStyleName;
  themeColor?: ThemeColor;
};

export function ThemedText({ style, type = 'body', themeColor = 'text', ...rest }: ThemedTextProps) {
  const theme = useTheme();

  return <Text style={[styles.base, { color: theme[themeColor] }, styles[type], style]} {...rest} />;
}

const styles = StyleSheet.create({
  base: Platform.select({ web: { fontFamily: Fonts.sans }, default: {} }),
  largeTitle: { fontSize: 34, lineHeight: 41, fontWeight: 700 },
  title2: { fontSize: 22, lineHeight: 28, fontWeight: 700 },
  title3: { fontSize: 20, lineHeight: 25, fontWeight: 600 },
  headline: { fontSize: 17, lineHeight: 22, fontWeight: 600 },
  body: { fontSize: 17, lineHeight: 22, fontWeight: 400 },
  subhead: { fontSize: 15, lineHeight: 20, fontWeight: 400 },
  footnote: { fontSize: 13, lineHeight: 18, fontWeight: 400 },
  caption: { fontSize: 12, lineHeight: 16, fontWeight: 400 },
  code: { fontSize: 13, lineHeight: 18, fontWeight: 400, fontFamily: Fonts.mono },
});
