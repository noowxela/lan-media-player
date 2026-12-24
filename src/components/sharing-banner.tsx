import { useRouter } from 'expo-router';
import { Pressable, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Icon } from '@/components/icon';
import { ThemedText } from '@/components/themed-text';
import { MaxContentWidth, MinTouch, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useSharing, type SharePhase } from '@/lib/sharing-context';

const LABELS: Record<Exclude<SharePhase, 'off'>, string> = {
  starting: '分享中… Starting',
  on: '分享中 Sharing',
  sleeping: '分享休眠中 Finishing transfers',
  paused: '分享已暂停 Resumes when app opens',
};

/** The banner has a fixed height (see `useScreenInsets`), so its one line of text stops growing here. */
const MAX_FONT_SCALE = 1.6;

/** Persistent "分享中" banner on every tab while the LAN share is on (tap → Transfer, Stop → stop sharing). */
export function SharingBanner() {
  const { phase, connected, stop, deleteGrants, revokeDeleteGrants } = useSharing();
  const insets = useSafeAreaInsets();
  const theme = useTheme();
  const router = useRouter();
  if (phase === 'off') return null;
  const count = phase === 'on' && connected.length ? ` · ${connected.length}` : '';
  return (
    <View pointerEvents="box-none" style={[styles.wrap, { top: insets.top }]}>
      <View style={[styles.pill, { backgroundColor: phase === 'on' ? theme.successFill : theme.neutralFill }]}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${LABELS[phase]}${count}`}
          accessibilityHint="Opens Transfer"
          onPress={() => router.navigate('/transfer')}
          style={styles.main}>
          <Icon name="share" size={18} color="#ffffff" />
          <ThemedText type="subhead" numberOfLines={1} maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.label}>
            {LABELS[phase]}
            {count}
          </ThemedText>
        </Pressable>
        {deleteGrants.length ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Revoke delete permission"
            onPress={revokeDeleteGrants}
            style={styles.action}>
            <View style={styles.grant}>
              <Icon name="trash" size={14} color="#ffffff" />
              <ThemedText type="footnote" maxFontSizeMultiplier={MAX_FONT_SCALE} style={styles.text}>
                删除已授权
              </ThemedText>
              <Icon name="close" size={12} color="#ffffff" />
            </View>
          </Pressable>
        ) : null}
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Stop sharing"
          onPress={() => void stop()}
          style={styles.action}>
          <ThemedText type="subhead" maxFontSizeMultiplier={MAX_FONT_SCALE} style={[styles.text, styles.stop]}>
            Stop
          </ThemedText>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    right: Spacing.three,
    left: Spacing.three,
    alignItems: 'center',
  },
  pill: {
    width: '100%',
    maxWidth: MaxContentWidth - 2 * Spacing.three,
    height: MinTouch,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 999,
    paddingLeft: Spacing.three,
    paddingRight: Spacing.two,
  },
  main: { flex: 1, height: MinTouch, flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  action: { height: MinTouch, minWidth: MinTouch, alignItems: 'center', justifyContent: 'center', paddingHorizontal: Spacing.one },
  text: { color: '#ffffff' },
  label: { color: '#ffffff', flexShrink: 1, fontWeight: 600 },
  stop: { fontWeight: 600 },
  grant: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.one,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.one,
    borderRadius: 999,
    backgroundColor: 'rgba(0, 0, 0, 0.28)',
  },
});
