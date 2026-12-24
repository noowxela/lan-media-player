import * as Clipboard from 'expo-clipboard';
import { useCallback, useEffect, useState } from 'react';
import { Alert, Platform, Switch } from 'react-native';

import { AppButton } from '@/components/app-button';
import { CalendarAccessCard } from '@/components/calendar-access-card';
import { ChangelogEntryView } from '@/components/changelog-view';
import { Cell, Row, Section } from '@/components/grouped-list';
import { Icon } from '@/components/icon';
import { Screen } from '@/components/screen';
import { ThemedText } from '@/components/themed-text';
import { useTheme } from '@/hooks/use-theme';
import { appInfoLine, formatBuildTime, getAppInfo } from '@/lib/app-info';
import { CHANGELOG } from '@/lib/changelog';
import { formatBytes } from '@/lib/format';
import { LAN_API_VERSION } from '@/lib/lan-server';
import {
  getLibraryFolderUri,
  listStoredMp3Files,
  subscribeLibrary,
} from '@/lib/library';
import { useSharing } from '@/lib/sharing-context';

const FILES_APP_PATH =
  Platform.OS === 'ios'
    ? 'Files → Browse → On My iPhone → Music Player → music'
    : 'App private storage → files → music';

export default function SettingsScreen() {
  const theme = useTheme();
  const [folderUri, setFolderUri] = useState('');
  const [files, setFiles] = useState<{ filename: string; size: number }[]>([]);
  const [copied, setCopied] = useState(false);
  const [versionCopied, setVersionCopied] = useState(false);
  const [showNotes, setShowNotes] = useState(false);
  const appInfo = getAppInfo();
  const sharing = useSharing();

  const refresh = useCallback(() => {
    setFolderUri(getLibraryFolderUri());
    setFiles(listStoredMp3Files());
  }, []);

  useEffect(() => {
    refresh();
    return subscribeLibrary(refresh);
  }, [refresh]);

  const copyPath = async () => {
    if (!folderUri) return;
    await Clipboard.setStringAsync(folderUri);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const copyVersion = async () => {
    await Clipboard.setStringAsync(
      `Music Player ${appInfoLine(appInfo)} · LAN API v${LAN_API_VERSION} · ${appInfo.features.join(', ')}`,
    );
    setVersionCopied(true);
    setTimeout(() => setVersionCopied(false), 2000);
  };

  const switchColors = { false: theme.fill, true: theme.accentFill };

  return (
    <Screen title="Settings">
      <Section
        header="LAN Sharing"
        footer={
          sharing.hasGraceTime
            ? 'Paired computers never need the PIN.'
            : 'Paired computers never need the PIN. This build has no background grace module yet: when locked without music, iOS pauses sharing after about 5 seconds instead of finishing transfers first. Rebuild the app to add it.'
        }>
        <Row
          title="锁屏保持连接 Keep Connected When Locked"
          subtitle="静音保活: plays a silent loop while sharing. Uses more battery and pauses audio from other apps. For personal builds only, because the App Store rejects it."
          trailing={
            <Switch
              accessibilityLabel="锁屏保持连接 Keep Connected When Locked"
              trackColor={switchColors}
              value={sharing.settings.keepAliveSilent}
              onValueChange={(v: boolean) => sharing.setSetting('keepAliveSilent', v)}
            />
          }
        />
        <Row
          title="Fixed PIN"
          subtitle="Keep the same PIN every time you start sharing."
          trailing={
            <Switch
              accessibilityLabel="Fixed PIN"
              trackColor={switchColors}
              value={sharing.settings.stablePin}
              onValueChange={(v: boolean) => sharing.setSetting('stablePin', v)}
            />
          }
        />
        <Row tone="action" title="New PIN" onPress={() => void sharing.rotatePin()} />
      </Section>

      <Section
        header="Paired Computers"
        footer="These reconnect without a PIN or Accept. Forget one, or disconnect it in Transfer, to require Accept again.">
        {sharing.paired.length === 0 ? (
          <Row title="No paired computers" />
        ) : (
          sharing.paired.map((device) => (
            <Row
              key={device.token}
              leading={<Icon name="computer" themeColor="textSecondary" />}
              title={device.name}
              subtitle={`${device.ip} · last seen ${new Date(device.lastSeen).toLocaleString()}`}
              trailing={
                <AppButton
                  label="Forget"
                  accessibilityLabel={`Forget ${device.name}`}
                  variant="plain"
                  destructive
                  onPress={() => sharing.revoke(device.token)}
                />
              }
            />
          ))
        )}
        {sharing.paired.length > 1 ? (
          <Row
            tone="destructive"
            title="Forget All…"
            onPress={() =>
              Alert.alert('Forget all paired computers?', 'They will need Accept again.', [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Forget All', style: 'destructive', onPress: () => sharing.revokeAll() },
              ])
            }
          />
        ) : null}
      </Section>

      <Section
        header="Library Folder"
        footer={
          Platform.OS === 'ios'
            ? 'Imported and transferred MP3s are saved here. If the folder is missing in Files, open Browse and look under On My iPhone.'
            : 'Imported and transferred MP3s are saved here. Android keeps this folder private, so other file managers usually cannot open it.'
        }>
        <Row title="In the Files App" subtitle={FILES_APP_PATH} />
        <Cell>
          <ThemedText type="code" themeColor="textSecondary" selectable>
            {folderUri || 'Loading…'}
          </ThemedText>
        </Cell>
        <Row
          tone="action"
          title={copied ? 'Copied' : 'Copy Path'}
          trailing={<Icon name={copied ? 'check' : 'copy'} size={20} themeColor="accent" />}
          onPress={() => void copyPath()}
        />
      </Section>

      <Section header={`MP3s in This Folder (${files.length})`}>
        {files.length === 0 ? (
          <Row title="No MP3s stored yet" />
        ) : (
          files.map((file) => (
            <Row key={file.filename} title={file.filename} subtitle={formatBytes(file.size)} />
          ))
        )}
      </Section>

      <CalendarAccessCard />

      <Section header="关于 · 版本 About" footer={versionCopied ? '已复制 Copied' : '点一下版本复制 · Tap the version to copy it'}>
        <Row
          accessibilityLabel="Copy version info"
          title={`Music Player v${appInfo.version}${appInfo.build ? ` (build ${appInfo.build})` : ''}`}
          subtitle={[
            `提交 commit ${appInfo.commit ? `${appInfo.commit}${appInfo.dirty ? '-dirty' : ''}` : '—'}${
              appInfo.builtAt ? ` · 构建 built ${formatBuildTime(appInfo.builtAt)}` : ''
            }`,
            `LAN API v${LAN_API_VERSION} · ${appInfo.features.join(' · ')}`,
          ].join('\n')}
          trailing={<Icon name={versionCopied ? 'check' : 'copy'} size={20} themeColor="accent" />}
          onPress={() => void copyVersion()}
        />
        <Row
          tone="action"
          title={showNotes ? '收起更新说明 Hide Release Notes' : `更新说明 Release Notes (${CHANGELOG.length})`}
          onPress={() => setShowNotes((v) => !v)}
        />
        {showNotes
          ? CHANGELOG.map((entry) => (
              <Cell key={entry.version}>
                <ChangelogEntryView entry={entry} />
              </Cell>
            ))
          : null}
      </Section>
    </Screen>
  );
}
