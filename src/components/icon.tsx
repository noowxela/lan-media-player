import { SymbolView, type SymbolViewProps } from 'expo-symbols';

import type { ThemeColor } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** SF Symbols on iOS, the matching Material Symbol on Android and web. */
const ICONS = {
  add: { ios: 'plus', android: 'add', web: 'add' },
  calendar: { ios: 'calendar', android: 'calendar_month', web: 'calendar_month' },
  check: { ios: 'checkmark', android: 'check', web: 'check' },
  checked: { ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' },
  close: { ios: 'xmark', android: 'close', web: 'close' },
  computer: { ios: 'desktopcomputer', android: 'computer', web: 'computer' },
  copy: { ios: 'doc.on.doc', android: 'content_copy', web: 'content_copy' },
  denied: { ios: 'exclamationmark.circle.fill', android: 'error', web: 'error' },
  next: { ios: 'forward.fill', android: 'fast_forward', web: 'fast_forward' },
  notes: { ios: 'music.note', android: 'music_note', web: 'music_note' },
  pause: { ios: 'pause.fill', android: 'pause', web: 'pause' },
  play: { ios: 'play.fill', android: 'play_arrow', web: 'play_arrow' },
  playing: { ios: 'speaker.wave.2.fill', android: 'volume_up', web: 'volume_up' },
  previous: { ios: 'backward.fill', android: 'fast_rewind', web: 'fast_rewind' },
  reminders: { ios: 'checklist', android: 'checklist', web: 'checklist' },
  repeatOne: { ios: 'repeat.1', android: 'repeat_one', web: 'repeat_one' },
  scan: { ios: 'qrcode.viewfinder', android: 'qr_code_scanner', web: 'qr_code_scanner' },
  share: { ios: 'wifi', android: 'wifi', web: 'wifi' },
  trash: { ios: 'trash.fill', android: 'delete', web: 'delete' },
  unchecked: { ios: 'circle', android: 'radio_button_unchecked', web: 'radio_button_unchecked' },
} as const satisfies Record<string, SymbolViewProps['name']>;

export type IconName = keyof typeof ICONS;

type Props = {
  name: IconName;
  size?: number;
  themeColor?: ThemeColor;
  /** Overrides `themeColor`, for icons on a filled background. */
  color?: string;
};

/** Decorative: the control or row around it carries the accessibility label. */
export function Icon({ name, size = 22, themeColor = 'text', color }: Props) {
  const theme = useTheme();
  return (
    <SymbolView
      name={ICONS[name]}
      size={size}
      tintColor={color ?? theme[themeColor]}
      accessibilityElementsHidden
      importantForAccessibility="no-hide-descendants"
    />
  );
}
