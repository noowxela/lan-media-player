import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Clipboard from 'expo-clipboard';
import { useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, TextInput, View } from 'react-native';
import QRCode from 'react-native-qrcode-svg';

import { AppButton } from '@/components/app-button';
import { Cell, Row, Section } from '@/components/grouped-list';
import { Icon } from '@/components/icon';
import { Screen } from '@/components/screen';
import { SegmentedControl } from '@/components/segmented-control';
import { ThemedText } from '@/components/themed-text';
import { MinTouch, Radius, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { formatBytes } from '@/lib/format';
import {
  downloadRemoteTrack,
  fetchRemoteTracks,
  hostBaseUrl,
  normalizeHostInput,
  parseJoinPayload,
} from '@/lib/lan-client';
import { LAN_PORT } from '@/lib/lan-server';
import { useSharing } from '@/lib/sharing-context';
import type { RemoteTrack } from '@/lib/types';

const MODES = [
  { value: 'host', label: 'Host' },
  { value: 'join', label: 'Join' },
] as const;

type Mode = 'host' | 'join';

export default function TransferScreen() {
  const theme = useTheme();
  const [mode, setMode] = useState<Mode>('host');
  const sharing = useSharing();
  const hosting = sharing.phase !== 'off' && sharing.phase !== 'starting';
  const { pin, ip, shareUrl, connected } = sharing;
  const [busy, setBusy] = useState(false);
  const [joinHost, setJoinHost] = useState('');
  const [joinPin, setJoinPin] = useState('');
  const [remoteTracks, setRemoteTracks] = useState<RemoteTrack[]>([]);
  const [status, setStatus] = useState('');
  const [scanning, setScanning] = useState(false);
  const [permission, requestPermission] = useCameraPermissions();

  // Sharing lives in SharingProvider (app level): it keeps running on other tabs and while music plays when
  // the phone is locked; access prompts are shown from there too.
  const startHost = () => {
    setStatus('');
    void sharing.start();
  };

  const stopHost = () => {
    void sharing.stop();
  };

  const copyUrl = async () => {
    if (!shareUrl) return;
    await Clipboard.setStringAsync(shareUrl);
    setStatus('Copied share URL');
  };

  const connect = async (hostValue = joinHost, pinValue = joinPin) => {
    setBusy(true);
    setStatus('');
    try {
      const { host, port } = normalizeHostInput(hostValue);
      const baseUrl = hostBaseUrl(host, port);
      const tracks = await fetchRemoteTracks(baseUrl, pinValue.trim());
      setRemoteTracks(tracks);
      setJoinHost(`${host}:${port}`);
      setJoinPin(pinValue.trim());
      setStatus(tracks.length ? `Found ${tracks.length} track(s)` : 'Connected — library is empty');
    } catch (error) {
      setRemoteTracks([]);
      setStatus(error instanceof Error ? error.message : 'Could not connect');
    } finally {
      setBusy(false);
    }
  };

  const download = async (track: RemoteTrack) => {
    setBusy(true);
    try {
      const { host, port } = normalizeHostInput(joinHost);
      await downloadRemoteTrack(hostBaseUrl(host, port), joinPin.trim(), track);
      setStatus(`Saved ${track.title}`);
    } catch (error) {
      setStatus(error instanceof Error ? error.message : 'Download failed');
    } finally {
      setBusy(false);
    }
  };

  const downloadAll = async () => {
    for (const track of remoteTracks) {
      await download(track);
    }
  };

  const onScan = (data: string) => {
    const parsed = parseJoinPayload(data);
    if (!parsed) {
      Alert.alert('Not a transfer QR', data);
      return;
    }
    const hostValue = `${parsed.host}:${parsed.port}`;
    setJoinHost(hostValue);
    if (parsed.pin) setJoinPin(parsed.pin);
    setScanning(false);
    void connect(hostValue, parsed.pin ?? joinPin);
  };

  const openScanner = async () => {
    if (!permission?.granted) {
      const result = await requestPermission();
      if (!result.granted) {
        Alert.alert('Camera needed', 'Allow camera to scan a share QR code, or type the IP instead.');
        return;
      }
    }
    setScanning(true);
  };

  const message = status || sharing.error;

  return (
    <Screen title="Transfer">
      <SegmentedControl options={MODES} value={mode} onChange={setMode} />

      {message || busy ? (
        <View style={styles.status} accessibilityLiveRegion="polite">
          {busy ? <ActivityIndicator color={theme.accent} /> : null}
          <ThemedText type="subhead" style={styles.flex}>
            {message || 'Working…'}
          </ThemedText>
        </View>
      ) : null}

      {mode === 'host' ? (
        hosting ? (
          <>
            <Section
              header="Share This Phone"
              footer={
                sharing.phase === 'on'
                  ? '分享中 — Open the link or scan the code on the other device. Sharing keeps running on other tabs.'
                  : sharing.phase === 'sleeping'
                    ? '休眠中 — Finishing transfers before iOS pauses the app.'
                    : '已暂停 — Resumes automatically with the same PIN now that the app is open.'
              }>
              <Cell>
                {shareUrl ? (
                  <View style={styles.qrWrap} accessible accessibilityRole="image" accessibilityLabel="QR code for the share link">
                    <QRCode value={shareUrl} size={184} />
                  </View>
                ) : null}
                <View style={styles.pin} accessible accessibilityLabel={`PIN ${pin.split('').join(' ')}`}>
                  <ThemedText type="footnote" themeColor="textSecondary">
                    PIN
                  </ThemedText>
                  <ThemedText type="largeTitle" style={styles.pinDigits}>
                    {pin}
                  </ThemedText>
                </View>
              </Cell>
              <Row
                tone="action"
                title="Copy Link"
                subtitle={shareUrl || `http://${ip}:${LAN_PORT}`}
                trailing={<Icon name="copy" size={20} themeColor="accent" />}
                onPress={() => void copyUrl()}
              />
            </Section>

            <Section header="Connected Devices">
              {connected.length === 0 ? (
                <Row title="No devices connected yet" />
              ) : (
                connected.map((client) => (
                  <Row
                    key={client.id}
                    leading={<Icon name="computer" themeColor="textSecondary" />}
                    title={client.name || client.ip}
                    subtitle={client.paired ? `Paired · ${client.ip}` : `Browser · ${client.ip}`}
                    trailing={
                      <AppButton
                        label="Disconnect"
                        accessibilityLabel={`Disconnect ${client.name || client.ip}`}
                        variant="plain"
                        destructive
                        onPress={() => sharing.disconnect(client.id)}
                      />
                    }
                  />
                ))
              )}
            </Section>

            <AppButton label="Stop Sharing" variant="secondary" destructive onPress={stopHost} />
          </>
        ) : (
          <Section header="Share This Phone">
            <Cell>
              <ThemedText themeColor="textSecondary">
                Open a link on a computer to add or download music, photos, and files. On another phone, choose Join.
              </ThemedText>
              <AppButton
                label={sharing.phase === 'starting' ? 'Starting…' : 'Start Sharing'}
                icon="share"
                busy={sharing.phase === 'starting'}
                onPress={startHost}
              />
            </Cell>
          </Section>
        )
      ) : (
        <>
          <Section
            header="Join Another Phone"
            footer="Scan the code on the other phone, or type the address and PIN it shows.">
            <View style={styles.field}>
              <ThemedText style={styles.fieldLabel}>Address</ThemedText>
              <TextInput
                accessibilityLabel="Address"
                value={joinHost}
                onChangeText={setJoinHost}
                placeholder="192.168.1.20:8765"
                placeholderTextColor={theme.textSecondary}
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="numbers-and-punctuation"
                style={[styles.input, { color: theme.text }]}
              />
            </View>
            <View style={styles.field}>
              <ThemedText style={styles.fieldLabel}>PIN</ThemedText>
              <TextInput
                accessibilityLabel="PIN"
                value={joinPin}
                onChangeText={setJoinPin}
                placeholder="4 digits"
                placeholderTextColor={theme.textSecondary}
                keyboardType="number-pad"
                style={[styles.input, { color: theme.text }]}
              />
            </View>
          </Section>
          <View style={styles.buttons}>
            <AppButton
              label="Scan Code"
              icon="scan"
              variant="secondary"
              grow
              onPress={() => void openScanner()}
            />
            <AppButton label="Connect" grow disabled={busy || !joinHost.trim()} onPress={() => void connect()} />
          </View>
          {scanning ? (
            <View style={styles.scanner}>
              <CameraView
                style={StyleSheet.absoluteFill}
                barcodeScannerSettings={{ barcodeTypes: ['qr'] }}
                onBarcodeScanned={({ data }) => onScan(data)}
              />
              <View style={styles.scanClose}>
                <AppButton label="Close Camera" onPress={() => setScanning(false)} />
              </View>
            </View>
          ) : null}
          {remoteTracks.length > 0 ? (
            <Section header="Tracks on That Phone">
              {remoteTracks.map((track) => (
                <Row
                  key={track.filename}
                  title={track.title}
                  subtitle={formatBytes(track.size)}
                  trailing={
                    <AppButton
                      label="Save"
                      accessibilityLabel={`Save ${track.title}`}
                      variant="plain"
                      disabled={busy}
                      onPress={() => void download(track)}
                    />
                  }
                />
              ))}
            </Section>
          ) : null}
          {remoteTracks.length > 1 ? (
            <AppButton label="Save All" disabled={busy} onPress={() => void downloadAll()} />
          ) : null}
        </>
      )}

      <Section header="Same Wi-Fi Only">
        <Cell>
          <ThemedText type="subhead" themeColor="textSecondary">
            Both devices need the same network. Guest Wi-Fi often blocks devices from seeing each other.
          </ThemedText>
          <ThemedText type="subhead" themeColor="textSecondary">
            With the phone locked, sharing stays on while music plays, or when 锁屏保持连接 is on in Settings.
            Otherwise it finishes running transfers, pauses, and restarts with the same PIN when you open the
            app. Paired computers reconnect by themselves.
          </ThemedText>
        </Cell>
      </Section>
    </Screen>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  status: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
  qrWrap: {
    alignSelf: 'center',
    // Scanners need dark on light in both appearances.
    backgroundColor: '#ffffff',
    padding: Spacing.three,
    borderRadius: Radius.medium,
  },
  pin: {
    alignItems: 'center',
  },
  pinDigits: {
    letterSpacing: 6,
    // Balances the space after the last digit.
    paddingLeft: 6,
    fontVariant: ['tabular-nums'],
  },
  field: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.three,
  },
  fieldLabel: {
    minWidth: 72,
  },
  input: {
    flex: 1,
    minWidth: 0,
    minHeight: MinTouch,
    fontSize: 17,
  },
  buttons: {
    flexDirection: 'row',
    gap: Spacing.two,
  },
  scanner: {
    height: 280,
    borderRadius: Radius.large,
    overflow: 'hidden',
    backgroundColor: '#000000',
  },
  scanClose: {
    position: 'absolute',
    bottom: Spacing.three,
    left: Spacing.three,
    right: Spacing.three,
  },
});
