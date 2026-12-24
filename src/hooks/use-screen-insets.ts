import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BottomTabInset, MinTouch, Spacing } from '@/constants/theme';
import { useSharing } from '@/lib/sharing-context';

/** Space a tab screen keeps free: safe area, tab bar, and the sharing banner while it shows. */
export function useScreenInsets() {
  const insets = useSafeAreaInsets();
  const { phase } = useSharing();
  return {
    top: insets.top + (phase === 'off' ? 0 : MinTouch + Spacing.one),
    bottom: insets.bottom + BottomTabInset,
  };
}
