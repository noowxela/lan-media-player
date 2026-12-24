import { useCallback, useEffect, useState } from 'react';
import { AppState, Linking } from 'react-native';

import { Row, Section } from '@/components/grouped-list';
import { Icon } from '@/components/icon';
import { calendarPermissions, requestCalendarAccess, type CalPermissions } from '@/lib/phone-calendar';

const LABEL: Record<string, string> = {
  granted: '已允许 Allowed',
  denied: '已拒绝 Denied',
  undetermined: '未设置 Not asked yet',
};

/** Settings card: lets the paired computer read / edit iPhone Calendar + Reminders (dashboard 📅 日历). */
export function CalendarAccessCard() {
  const [perm, setPerm] = useState<CalPermissions | null>(null);
  const [error, setError] = useState('');

  const refresh = useCallback(() => {
    calendarPermissions()
      .then((p) => {
        setPerm(p);
        setError('');
      })
      .catch((e: unknown) => setError(e instanceof Error ? e.message : String(e)));
  }, []);

  useEffect(() => {
    refresh();
    const sub = AppState.addEventListener('change', (s) => {
      if (s === 'active') refresh(); // back from iOS Settings
    });
    return () => sub.remove();
  }, [refresh]);

  const ask = async () => {
    try {
      setPerm(await requestCalendarAccess());
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    }
  };

  const allGranted = perm?.calendar === 'granted' && perm?.reminders === 'granted';
  const anyDenied = perm?.calendar === 'denied' || perm?.reminders === 'denied';

  const status = (state?: string) => (
    <Icon
      name={state === 'granted' ? 'checked' : state === 'denied' ? 'denied' : 'unchecked'}
      themeColor={state === 'granted' ? 'accent' : state === 'denied' ? 'destructive' : 'textSecondary'}
    />
  );

  return (
    <Section
      header="日历与提醒事项 Calendar & Reminders"
      footer={
        error ||
        (anyDenied
          ? 'iOS 只会询问一次。请到 设置 → Music Player 打开 "日历" 和 "提醒事项" (完全访问)。'
          : '允许后, 已连接的电脑 (知识中心日历) 可以查看、新建、修改日历活动和提醒事项; 删除仍需要 "允许删除"。')
      }>
      <Row
        leading={<Icon name="calendar" themeColor="textSecondary" />}
        title="日历 Calendar"
        subtitle={perm ? (LABEL[perm.calendar] ?? perm.calendar) : '…'}
        trailing={perm ? status(perm.calendar) : null}
      />
      <Row
        leading={<Icon name="reminders" themeColor="textSecondary" />}
        title="提醒事项 Reminders"
        subtitle={perm ? (LABEL[perm.reminders] ?? perm.reminders) : '…'}
        trailing={perm ? status(perm.reminders) : null}
      />
      {!allGranted && !anyDenied ? (
        <Row tone="action" title="允许访问 Allow Access" onPress={() => void ask()} />
      ) : null}
      {anyDenied ? (
        <Row tone="action" title="打开 iPhone 设置 Open Settings" onPress={() => void Linking.openSettings()} />
      ) : null}
    </Section>
  );
}
