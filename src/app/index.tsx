import { useState } from 'react';
import { FlatList, Pressable, StyleSheet, View } from 'react-native';
import ReanimatedSwipeable from 'react-native-gesture-handler/ReanimatedSwipeable';

import { AppButton } from '@/components/app-button';
import { Icon } from '@/components/icon';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { TrackArtwork } from '@/components/track-artwork';
import { MaxContentWidth, MinTouch, Radius, Spacing } from '@/constants/theme';
import { useScreenInsets } from '@/hooks/use-screen-insets';
import { useTheme } from '@/hooks/use-theme';
import { formatTime } from '@/lib/format';
import { confirmLocalDelete } from '@/lib/local-delete-confirm';
import { useMusic } from '@/lib/player-context';
import type { Track } from '@/lib/types';

const countTracks = (count: number) => `${count} ${count === 1 ? 'track' : 'tracks'}`;

export default function LibraryScreen() {
  const insets = useScreenInsets();
  const { tracks, currentTrack, isPlaying, playTrack, importTracks, deleteTrack, deleteTracks } =
    useMusic();
  const [selecting, setSelecting] = useState(false);
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const selectedCount = selected.size;
  const allSelected = tracks.length > 0 && selectedCount === tracks.length;

  const exitSelectMode = () => {
    setSelecting(false);
    setSelected(new Set());
  };

  const toggleSelected = (id: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const onDeleteOne = (track: Track) => {
    confirmLocalDelete('Delete track', `Delete ${track.title}? This cannot be undone.`, () => {
      void deleteTrack(track.id);
    });
  };

  const onDeleteSelected = () => {
    if (selectedCount === 0) return;
    confirmLocalDelete('Delete tracks', `Delete ${countTracks(selectedCount)}? This cannot be undone.`, () => {
      void deleteTracks([...selected]).then(exitSelectMode);
    });
  };

  return (
    <ThemedView style={[styles.container, { paddingTop: insets.top }]}>
      <View style={styles.toolbar}>
        {selecting ? (
          <>
            <AppButton
              label={allSelected ? 'Deselect All' : 'Select All'}
              variant="plain"
              onPress={() => setSelected(allSelected ? new Set() : new Set(tracks.map((track) => track.id)))}
            />
            <View style={styles.toolbarEnd}>
              <AppButton
                label="Delete"
                variant="plain"
                destructive
                disabled={selectedCount === 0}
                onPress={onDeleteSelected}
              />
              <AppButton label="Cancel" variant="plain" onPress={exitSelectMode} />
            </View>
          </>
        ) : tracks.length > 0 ? (
          <>
            <AppButton label="Select" variant="plain" onPress={() => setSelecting(true)} />
            <AppButton label="Import" icon="add" variant="plain" accessibilityLabel="Import MP3s" onPress={() => void importTracks()} />
          </>
        ) : null}
      </View>
      <FlatList
        data={tracks}
        keyExtractor={(item) => item.id}
        extraData={{ selecting, selected, currentTrackId: currentTrack?.id, isPlaying }}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + Spacing.four }]}
        ListHeaderComponent={
          <View style={styles.header}>
            <ThemedText type="largeTitle" accessibilityRole="header">
              Library
            </ThemedText>
            {tracks.length > 0 ? (
              <ThemedText type="subhead" themeColor="textSecondary" accessibilityLiveRegion="polite">
                {selecting ? `${selectedCount} selected` : countTracks(tracks.length)}
              </ThemedText>
            ) : null}
          </View>
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Icon name="notes" size={48} themeColor="textSecondary" />
            <View style={styles.emptyText}>
              <ThemedText type="title2" style={styles.centered}>
                No Songs Yet
              </ThemedText>
              <ThemedText themeColor="textSecondary" style={styles.centered}>
                Import MP3s from Files, or receive them over Wi-Fi in Transfer.
              </ThemedText>
            </View>
            <AppButton label="Import MP3s" icon="add" onPress={() => void importTracks()} />
          </View>
        }
        renderItem={({ item, index }) => (
          <TrackRow
            track={item}
            first={index === 0}
            last={index === tracks.length - 1}
            active={item.id === currentTrack?.id}
            playing={item.id === currentTrack?.id && isPlaying}
            selecting={selecting}
            checked={selected.has(item.id)}
            onPress={() => (selecting ? toggleSelected(item.id) : playTrack(item))}
            onLongPress={() => {
              if (selecting) return;
              setSelecting(true);
              setSelected(new Set([item.id]));
            }}
            onDelete={() => onDeleteOne(item)}
          />
        )}
      />
    </ThemedView>
  );
}

type TrackRowProps = {
  track: Track;
  first: boolean;
  last: boolean;
  active: boolean;
  playing: boolean;
  selecting: boolean;
  checked: boolean;
  onPress: () => void;
  onLongPress: () => void;
  onDelete: () => void;
};

function TrackRow({
  track,
  first,
  last,
  active,
  playing,
  selecting,
  checked,
  onPress,
  onLongPress,
  onDelete,
}: TrackRowProps) {
  const theme = useTheme();
  const detail = [track.artist, track.duration ? formatTime(track.duration) : track.artist ? '' : track.filename]
    .filter(Boolean)
    .join(' · ');
  return (
    <View
      style={[
        styles.rowClip,
        { backgroundColor: theme.surface },
        first && styles.firstRow,
        last && styles.lastRow,
      ]}>
      <ReanimatedSwipeable
        enabled={!selecting}
        friction={1.5}
        overshootRight={false}
        renderRightActions={(_progress, _translation, swipeable) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Delete ${track.title}`}
            onPress={() => {
              swipeable.close();
              onDelete();
            }}
            style={[styles.swipeDelete, { backgroundColor: theme.destructiveFill }]}>
            <Icon name="trash" color="#ffffff" />
          </Pressable>
        )}>
        <Pressable
          accessibilityRole={selecting ? 'checkbox' : 'button'}
          accessibilityLabel={`${track.title}, ${detail}${active ? (playing ? ', now playing' : ', paused') : ''}`}
          accessibilityState={selecting ? { checked } : { selected: active }}
          accessibilityActions={selecting ? [] : [{ name: 'delete', label: 'Delete' }]}
          onAccessibilityAction={({ nativeEvent }) => {
            if (nativeEvent.actionName === 'delete') onDelete();
          }}
          onPress={onPress}
          onLongPress={onLongPress}
          style={({ pressed }) => [
            styles.row,
            { backgroundColor: pressed ? theme.surfacePressed : theme.surface },
          ]}>
          {selecting ? (
            <Icon name={checked ? 'checked' : 'unchecked'} size={24} themeColor={checked ? 'accent' : 'textSecondary'} />
          ) : null}
          <TrackArtwork name={track.filename} size={48} radius={Radius.small} />
          <View style={styles.rowText}>
            <ThemedText
              type={active ? 'headline' : 'body'}
              themeColor={active ? 'accent' : 'text'}
              numberOfLines={2}>
              {track.title}
            </ThemedText>
            <ThemedText type="subhead" themeColor="textSecondary" numberOfLines={1}>
              {detail}
            </ThemedText>
          </View>
          {active ? <Icon name={playing ? 'playing' : 'pause'} size={20} themeColor="accent" /> : null}
        </Pressable>
      </ReanimatedSwipeable>
      {last ? null : <View style={[styles.separator, { backgroundColor: theme.separator }]} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  toolbar: {
    minHeight: MinTouch,
    width: '100%',
    maxWidth: MaxContentWidth,
    alignSelf: 'center',
    paddingHorizontal: Spacing.three,
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  toolbarEnd: {
    flexDirection: 'row',
    gap: Spacing.four,
  },
  content: {
    paddingHorizontal: Spacing.three,
    maxWidth: MaxContentWidth,
    width: '100%',
    alignSelf: 'center',
    flexGrow: 1,
  },
  header: {
    marginBottom: Spacing.three,
  },
  empty: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.four,
    paddingHorizontal: Spacing.four,
  },
  emptyText: {
    gap: Spacing.two,
  },
  centered: {
    textAlign: 'center',
  },
  rowClip: {
    overflow: 'hidden',
  },
  firstRow: {
    borderTopLeftRadius: Radius.large,
    borderTopRightRadius: Radius.large,
  },
  lastRow: {
    borderBottomLeftRadius: Radius.large,
    borderBottomRightRadius: Radius.large,
  },
  row: {
    minHeight: 64,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.three,
  },
  rowText: {
    flex: 1,
    gap: Spacing.half,
  },
  separator: {
    height: StyleSheet.hairlineWidth,
    marginLeft: Spacing.three + 48 + 12,
  },
  swipeDelete: {
    width: 80,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
