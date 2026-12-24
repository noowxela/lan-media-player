import Slider from '@react-native-community/slider';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';

import { Icon, type IconName } from '@/components/icon';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { TrackArtwork } from '@/components/track-artwork';
import { MinTouch, Radius, Spacing } from '@/constants/theme';
import { useScreenInsets } from '@/hooks/use-screen-insets';
import { useTheme } from '@/hooks/use-theme';
import { formatTime } from '@/lib/format';
import { useMusic } from '@/lib/player-context';

const MAX_ARTWORK = 420;

export default function PlayerScreen() {
  const insets = useScreenInsets();
  const theme = useTheme();
  const window = useWindowDimensions();
  const {
    tracks,
    currentTrack,
    isPlaying,
    currentTime,
    duration,
    loop,
    togglePlay,
    playNext,
    playPrevious,
    seek,
    setLoop,
  } = useMusic();
  // While a finger is on the slider it follows the finger, not the playback position.
  const [scrubTime, setScrubTime] = useState<number | null>(null);

  const artwork = Math.min(window.width - 2 * Spacing.four, window.height * 0.42, MAX_ARTWORK);
  const canPlay = !!currentTrack || tracks.length > 0;
  const shownTime = scrubTime ?? currentTime;

  return (
    <ThemedView type="surface" style={styles.container}>
      <ScrollView
        contentContainerStyle={[
          styles.content,
          { paddingTop: insets.top + Spacing.four, paddingBottom: insets.bottom + Spacing.four },
        ]}>
        {currentTrack ? (
          <TrackArtwork name={currentTrack.filename} size={artwork} radius={Radius.large} />
        ) : (
          <View style={[styles.noArtwork, { width: artwork, height: artwork, backgroundColor: theme.fill }]}>
            <Icon name="notes" size={72} themeColor="textSecondary" />
          </View>
        )}

        <View style={[styles.panel, { width: artwork }]}>
          <View style={styles.titles}>
            <ThemedText type="title2" numberOfLines={3} accessibilityRole="header">
              {currentTrack?.title ?? 'Nothing Playing'}
            </ThemedText>
            <ThemedText themeColor="textSecondary" numberOfLines={2}>
              {currentTrack
                ? (currentTrack.artist ?? 'Local MP3')
                : canPlay
                  ? 'Press play to start your library.'
                  : 'Import MP3s in Library to start listening.'}
            </ThemedText>
          </View>

          <View>
            <Slider
              accessibilityLabel="Playback position"
              accessibilityValue={{ text: `${formatTime(shownTime)} of ${formatTime(duration)}` }}
              disabled={!currentTrack}
              value={Math.min(currentTime, duration || currentTime)}
              minimumValue={0}
              maximumValue={Math.max(duration, 0.1)}
              minimumTrackTintColor={theme.accentFill}
              maximumTrackTintColor={theme.fill}
              thumbTintColor={theme.accentFill}
              style={styles.slider}
              onValueChange={(value) => {
                if (scrubTime !== null) setScrubTime(value);
              }}
              onSlidingStart={setScrubTime}
              onSlidingComplete={(value) => {
                void seek(value).finally(() => setScrubTime(null));
              }}
            />
            <View style={styles.times}>
              <ThemedText type="footnote" themeColor="textSecondary" style={styles.time}>
                {formatTime(shownTime)}
              </ThemedText>
              <ThemedText type="footnote" themeColor="textSecondary" style={styles.time}>
                {formatTime(duration)}
              </ThemedText>
            </View>
          </View>

          <View style={styles.controls}>
            <TransportButton icon="previous" label="Previous" size={36} disabled={!canPlay} onPress={playPrevious} />
            <TransportButton
              icon={isPlaying ? 'pause' : 'play'}
              label={isPlaying ? 'Pause' : 'Play'}
              size={52}
              disabled={!canPlay}
              onPress={togglePlay}
            />
            <TransportButton icon="next" label="Next" size={36} disabled={!canPlay} onPress={playNext} />
          </View>

          <Pressable
            accessibilityRole="switch"
            accessibilityLabel="Repeat this track"
            accessibilityState={{ checked: loop }}
            onPress={() => setLoop(!loop)}
            style={({ pressed }) => [
              styles.repeat,
              { backgroundColor: loop ? theme.accentFill : theme.fill, opacity: pressed ? 0.6 : 1 },
            ]}>
            <Icon name="repeatOne" size={20} color={loop ? '#ffffff' : theme.text} />
            <ThemedText type="subhead" style={loop && styles.repeatOn}>
              {loop ? 'Repeat On' : 'Repeat Off'}
            </ThemedText>
          </Pressable>
        </View>
      </ScrollView>
    </ThemedView>
  );
}

function TransportButton({
  icon,
  label,
  size,
  disabled,
  onPress,
}: {
  icon: IconName;
  label: string;
  size: number;
  disabled: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.transport, { opacity: disabled ? 0.3 : pressed ? 0.5 : 1 }]}>
      <Icon name={icon} size={size} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.four,
  },
  noArtwork: {
    borderRadius: Radius.large,
    alignItems: 'center',
    justifyContent: 'center',
  },
  panel: {
    gap: Spacing.three,
  },
  titles: {
    gap: Spacing.half,
  },
  slider: {
    height: MinTouch,
  },
  times: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  time: {
    fontVariant: ['tabular-nums'],
  },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-evenly',
  },
  transport: {
    width: 72,
    height: 72,
    alignItems: 'center',
    justifyContent: 'center',
  },
  repeat: {
    alignSelf: 'center',
    minHeight: MinTouch,
    paddingHorizontal: Spacing.three,
    borderRadius: 999,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
  },
  repeatOn: {
    color: '#ffffff',
  },
});
