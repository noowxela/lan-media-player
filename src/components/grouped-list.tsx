import { Children, Fragment, isValidElement, type ReactNode } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';

import { ThemedText } from '@/components/themed-text';
import { Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** Inset grouped section, as in iOS Settings: header above, rows with hairlines, explanation below. */
export function Section({
  header,
  footer,
  children,
}: {
  header?: string;
  footer?: ReactNode;
  children: ReactNode;
}) {
  const theme = useTheme();
  const rows = Children.toArray(children).filter(isValidElement);
  return (
    <View style={styles.section}>
      {header ? (
        <ThemedText type="headline" accessibilityRole="header" style={styles.header}>
          {header}
        </ThemedText>
      ) : null}
      <View style={[styles.group, { backgroundColor: theme.surface }]}>
        {rows.map((row, index) => (
          <Fragment key={row.key}>
            {index > 0 ? <View style={[styles.separator, { backgroundColor: theme.separator }]} /> : null}
            {row}
          </Fragment>
        ))}
      </View>
      {typeof footer === 'string' ? (
        <ThemedText type="footnote" themeColor="textSecondary" style={styles.footer}>
          {footer}
        </ThemedText>
      ) : (
        footer
      )}
    </View>
  );
}

type RowProps = {
  title: string;
  subtitle?: string;
  /** Short value at the trailing end. */
  value?: string;
  leading?: ReactNode;
  trailing?: ReactNode;
  /** `action` rows read as buttons. */
  tone?: 'default' | 'action' | 'destructive';
  onPress?: () => void;
  accessibilityLabel?: string;
};

export function Row({
  title,
  subtitle,
  value,
  leading,
  trailing,
  tone = 'default',
  onPress,
  accessibilityLabel,
}: RowProps) {
  const theme = useTheme();
  const content = (
    <>
      {leading}
      <View style={styles.text}>
        <ThemedText
          themeColor={tone === 'action' ? 'accent' : tone === 'destructive' ? 'destructive' : 'text'}>
          {title}
        </ThemedText>
        {subtitle ? (
          <ThemedText type="footnote" themeColor="textSecondary">
            {subtitle}
          </ThemedText>
        ) : null}
      </View>
      {value ? (
        <ThemedText themeColor="textSecondary" style={styles.value}>
          {value}
        </ThemedText>
      ) : null}
      {trailing}
    </>
  );
  if (!onPress) return <View style={styles.row}>{content}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: theme.surfacePressed }]}>
      {content}
    </Pressable>
  );
}

/** Free-form content inside a section, with the same insets as a row. */
export function Cell({ children }: { children: ReactNode }) {
  return <View style={styles.cell}>{children}</View>;
}

const styles = StyleSheet.create({
  section: { gap: Spacing.two },
  header: { paddingHorizontal: Spacing.three },
  footer: { paddingHorizontal: Spacing.three },
  group: { borderRadius: Radius.large, overflow: 'hidden' },
  separator: { height: StyleSheet.hairlineWidth, marginLeft: Spacing.three },
  row: {
    minHeight: 52,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  text: { flex: 1, gap: Spacing.half },
  value: { flexShrink: 1, textAlign: 'right' },
  cell: { padding: Spacing.three, gap: Spacing.three },
});
