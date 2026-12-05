import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { StyleSheet, View } from 'react-native';

import { getDestination } from '../data/destinations';
import { colors, radius, shadow } from '../theme';
import { formatRange } from '../utils/date';
import AppText from './AppText';
import IconButton from './IconButton';
import PressableScale from './PressableScale';
import StatusPill from './StatusPill';

export default function TripCard({ trip, onPress, onEdit, onDelete }) {
  const destination = getDestination(trip.destinationId);
  const photoCount = trip.photos?.length || 0;

  return (
    <PressableScale
      testID={`trip-card-${trip.id}`}
      onPress={onPress}
      style={[styles.card, shadow.soft]}
    >
      <Image
        source={destination?.image}
        style={styles.image}
        contentFit="cover"
        transition={220}
      />
      <View style={styles.body}>
        <View style={styles.topRow}>
          <StatusPill status={trip.status} />
          <View style={styles.actions}>
            <IconButton
              name="create-outline"
              size={32}
              iconSize={16}
              variant="light"
              onPress={onEdit}
              accessibilityLabel={`Edit trip to ${destination?.name}`}
            />
            <IconButton
              name="trash-outline"
              size={32}
              iconSize={16}
              variant="light"
              onPress={onDelete}
              accessibilityLabel={`Delete trip to ${destination?.name}`}
            />
          </View>
        </View>
        <AppText variant="h3" numberOfLines={1} style={styles.name}>
          {destination?.name || 'Unknown place'}
        </AppText>
        <AppText variant="small" color={colors.muted}>
          {formatRange(trip.startDate, trip.nights)}
        </AppText>
        <View style={styles.meta}>
          <Ionicons name="moon-outline" size={13} color={colors.inkSoft} />
          <AppText variant="caption" color={colors.inkSoft}>
            {trip.nights} {trip.nights === 1 ? 'night' : 'nights'}
          </AppText>
          {photoCount > 0 ? (
            <>
              <View style={styles.dot} />
              <Ionicons name="camera-outline" size={13} color={colors.inkSoft} />
              <AppText variant="caption" color={colors.inkSoft}>
                {photoCount} {photoCount === 1 ? 'photo' : 'photos'}
              </AppText>
            </>
          ) : null}
        </View>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: 12,
    padding: 10,
    paddingRight: 14,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  image: {
    width: 92,
    height: 104,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
  },
  body: {
    flex: 1,
    paddingTop: 4,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  actions: {
    flexDirection: 'row',
    gap: 6,
  },
  name: {
    marginTop: 6,
  },
  meta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 5,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.faint,
    marginHorizontal: 2,
  },
});