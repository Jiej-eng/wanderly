import { Ionicons } from '@expo/vector-icons';
import { useMemo, useState } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import AppText from '../components/AppText';
import Chip from '../components/Chip';
import EmptyState from '../components/EmptyState';
import PressableScale from '../components/PressableScale';
import TripCard from '../components/TripCard';
import { useTrips } from '../context/TripsContext';
import { getDestination } from '../data/destinations';
import { colors, radius, shadow } from '../theme';

const FILTERS = [
  { key: 'all', label: 'All' },
  { key: 'planned', label: 'Planned' },
  { key: 'ongoing', label: 'Travelling' },
  { key: 'completed', label: 'Completed' },
];

export default function TripsScreen({ navigation }) {
  const { trips, deleteTrip, ready } = useTrips();
  const [filter, setFilter] = useState('all');

  const stats = useMemo(() => {
    const nights = trips.reduce((total, trip) => total + (Number(trip.nights) || 0), 0);
    const photos = trips.reduce((total, trip) => total + (trip.photos?.length || 0), 0);
    const countries = new Set(trips.map((trip) => trip.destinationId)).size;
    return { nights, photos, countries };
  }, [trips]);

  const visible = useMemo(() => {
    const list = filter === 'all' ? trips : trips.filter((trip) => trip.status === filter);
    return [...list].sort((a, b) => a.startDate.localeCompare(b.startDate));
  }, [filter, trips]);

  const confirmDelete = (trip, destinationName) => {
    Alert.alert(
      `Delete trip to ${destinationName}?`,
      'This removes the dates, notes and photos for this trip. It cannot be undone.',
      [
        { text: 'Keep it', style: 'cancel' },
        { text: 'Delete', style: 'destructive', onPress: () => deleteTrip(trip.id) },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
      >
        <View style={styles.header}>
          <View>
            <AppText variant="label" color={colors.primary}>
              Your plans
            </AppText>
            <AppText variant="display">My trips</AppText>
          </View>
          <View style={styles.countBadge}>
            <AppText variant="h2" color={colors.primary}>
              {trips.length}
            </AppText>
            <AppText variant="caption" color={colors.muted}>
              SAVED
            </AppText>
          </View>
        </View>

        <View style={[styles.statsRow, shadow.soft]}>
          <View style={styles.statItem}>
            <AppText variant="h2">{stats.countries}</AppText>
            <AppText variant="caption" color={colors.muted}>
              PLACES
            </AppText>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <AppText variant="h2">{stats.nights}</AppText>
            <AppText variant="caption" color={colors.muted}>
              NIGHTS
            </AppText>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <AppText variant="h2">{stats.photos}</AppText>
            <AppText variant="caption" color={colors.muted}>
              PHOTOS
            </AppText>
          </View>
        </View>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filters}>
          {FILTERS.map((item) => (
            <Chip
              key={item.key}
              label={item.label}
              selected={filter === item.key}
              onPress={() => setFilter(item.key)}
            />
          ))}
        </ScrollView>

        <View style={styles.list}>
          {visible.map((trip) => (
            <TripCard
              key={trip.id}
              trip={trip}
              onPress={() => navigation.navigate('TripDetail', { id: trip.id })}
              onEdit={() => navigation.navigate('TripForm', { tripId: trip.id })}
              onDelete={() =>
                confirmDelete(trip, getDestination(trip.destinationId)?.name || 'this place')
              }
            />
          ))}

          {ready && visible.length === 0 ? (
            <EmptyState
              icon="briefcase-outline"
              title={filter === 'all' ? 'No trips yet' : 'Nothing in this list'}
              description={
                filter === 'all'
                  ? 'Pick a place you love, add your dates and keep every note and photo in one place.'
                  : 'Change the filter, or start planning something new.'
              }
              actionLabel="Plan a trip"
              onAction={() => navigation.navigate('TripForm', {})}
            />
          ) : null}
        </View>

        <View style={styles.hint}>
          <Ionicons name="information-circle-outline" size={15} color={colors.muted} />
          <AppText variant="caption" color={colors.muted} style={styles.hintText}>
            Trips are stored on this device with AsyncStorage and survive a full restart.
          </AppText>
        </View>
      </ScrollView>

      <PressableScale
        onPress={() => navigation.navigate('TripForm', {})}
        style={[styles.fab, shadow.float]}
        accessibilityLabel="Create a new trip"
      >
        <Ionicons name="add" size={26} color={colors.white} />
      </PressableScale>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    paddingHorizontal: 20,
    paddingBottom: 150,
    gap: 18,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    paddingTop: 10,
  },
  countBadge: {
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  statsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
    gap: 2,
  },
  statDivider: {
    width: 1,
    height: 30,
    backgroundColor: colors.line,
  },
  filters: {
    gap: 8,
  },
  list: {
    gap: 10,
  },
  hint: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 6,
    paddingHorizontal: 4,
  },
  hintText: {
    flex: 1,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 100,
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
  },
});