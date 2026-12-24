import { ActivityIndicator, Pressable, StyleSheet, type PressableProps } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { ThemedText } from '@/components/themed-text';
import { MinTouch, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

type Props = Omit<PressableProps, 'style' | 'children'> & {
  label: string;
  icon?: IconName;
  /** `primary`: the one most likely action. `plain`: text only, for bars and rows. */
  variant?: 'primary' | 'secondary' | 'plain';
  destructive?: boolean;
  /** Shows a spinner next to the label and blocks presses. */
  busy?: boolean;
  /** Share the width equally with the other buttons of a row. */
  grow?: boolean;
};

export function AppButton({
  label,
  icon,
  variant = 'primary',
  destructive = false,
  busy = false,
  grow = false,
  disabled,
  ...props
}: Props) {
  const theme = useTheme();
  const inactive = disabled || busy;
  const color =
    variant === 'primary' ? '#ffffff' : destructive ? theme.destructive : theme.accent;
  const backgroundColor =
    variant === 'primary'
      ? destructive
        ? theme.destructiveFill
        : theme.accentFill
      : variant === 'secondary'
        ? theme.fill
        : 'transparent';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: !!inactive, busy }}
      {...props}
      disabled={inactive}
      style={({ pressed }) => [
        variant === 'plain' ? styles.plain : styles.filled,
        grow && styles.grow,
        { backgroundColor, opacity: disabled ? 0.4 : pressed ? 0.6 : 1 },
      ]}>
      {busy ? (
        <ActivityIndicator size="small" color={color} />
      ) : icon ? (
        <Icon name={icon} size={20} color={color} />
      ) : null}
      <ThemedText type={variant === 'plain' ? 'body' : 'headline'} style={[styles.label, { color }]}>
        {label}
      </ThemedText>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  filled: {
    minHeight: 50,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.four,
    borderRadius: Radius.medium,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.two,
  },
  plain: {
    minHeight: MinTouch,
    minWidth: MinTouch,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.one,
  },
  grow: { flex: 1 },
  label: { flexShrink: 1, textAlign: 'center' },
});
