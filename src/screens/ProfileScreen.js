import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { useMemo } from 'react';
import { Alert, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import AppText from '../components/AppText';
import PressableScale from '../components/PressableScale';
import PrimaryButton from '../components/PrimaryButton';
import { useTrips } from '../context/TripsContext';
import { getDestination } from '../data/destinations';
import { colors, radius, shadow } from '../theme';
import { timeAgo } from '../utils/date';

export default function ProfileScreen({ navigation }) {
  const { trips, favourites, savedAt, resetAll } = useTrips();

  const stats = useMemo(() => {
    const nights = trips.reduce((total, trip) => total + (Number(trip.nights) || 0), 0);
    const photos = trips.reduce((total, trip) => total + (trip.photos?.length || 0), 0);
    return { nights, photos };
  }, [trips]);

  const savedPlaces = favourites.map(getDestination).filter(Boolean);

  const confirmReset = () => {
    Alert.alert(
      'Reset all data?',
      'Every trip, note, photo and saved place will be removed from this device. This cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Reset everything',
          style: 'destructive',
          onPress: async () => {
            await resetAll();
            Alert.alert('Done', 'Wanderly is back to a clean slate.');
          },
        },
      ]
    );
  };

  const showAbout = () => {
    Alert.alert(
      'Wanderly',
      'Version 1.0.0\n\nA travel planner built with React Native and Expo. Data is stored locally with AsyncStorage, location comes from expo-location and photos from expo-image-picker.\n\nBuilt for COMP10013 Dynamic Web Technologies.',
      [{ text: 'Close' }]
    );
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View style={styles.avatar}>
            <Ionicons name="compass" size={26} color={colors.white} />
          </View>
          <View style={styles.headerCopy}>
            <AppText variant="label" color={colors.primary}>
              Your profile
            </AppText>
            <AppText variant="h1">Traveller</AppText>
            <AppText variant="small" color={colors.muted}>
              {trips.length === 0
                ? 'Your journeys start here'
                : `${trips.length} ${trips.length === 1 ? 'trip' : 'trips'} planned`}
            </AppText>
          </View>
        </View>

        <View style={styles.grid}>
          <StatCard icon="briefcase-outline" value={trips.length} label="Trips" />
          <StatCard icon="moon-outline" value={stats.nights} label="Nights" />
          <StatCard icon="camera-outline" value={stats.photos} label="Photos" />
          <StatCard icon="heart-outline" value={favourites.length} label="Saved" />
        </View>

        {savedPlaces.length > 0 ? (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <AppText variant="h2">Saved places</AppText>
              <AppText variant="caption" color={colors.muted}>
                {savedPlaces.length}
              </AppText>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.savedRow}>
              {savedPlaces.map((place) => (
                <PressableScale
                  key={place.id}
                  onPress={() => navigation.navigate('Destination', { id: place.id })}
                  style={styles.savedCard}
                >
                  <Image source={place.image} style={styles.savedImage} contentFit="cover" transition={180} />
                  <View style={styles.savedFooter}>
                    <AppText variant="caption" color={colors.ink} numberOfLines={1}>
                      {place.name}
                    </AppText>
                  </View>
                </PressableScale>
              ))}
            </ScrollView>
          </View>
        ) : null}

        <View style={styles.section}>
          <AppText variant="h2">On this device</AppText>
          <View style={[styles.infoCard, shadow.soft]}>
            <InfoRow icon="save-outline" label="Storage engine" value="AsyncStorage" />
            <View style={styles.separator} />
            <InfoRow icon="albums-outline" label="Trips record" value={`${trips.length} ${trips.length === 1 ? 'item' : 'items'}`} />
            <View style={styles.separator} />
            <InfoRow
              icon="heart-outline"
              label="Favourites record"
              value={`${favourites.length} ${favourites.length === 1 ? 'item' : 'items'}`}
            />
            <View style={styles.separator} />
            <InfoRow
              icon="time-outline"
              label="Last write"
              value={savedAt ? timeAgo(savedAt) : 'not yet'}
            />
            <View style={styles.separator} />
            <InfoRow icon="cloud-offline-outline" label="Network" value="Fully offline" />
          </View>
          <AppText variant="caption" color={colors.faint} style={styles.keyHint}>
            Keys: wanderly/trips/v1 · wanderly/favourites/v1
          </AppText>
        </View>

        <View style={styles.section}>
          <AppText variant="h2">Settings</AppText>
          <View style={[styles.menu, shadow.soft]}>
            <MenuRow
              icon="information-circle-outline"
              label="About Wanderly"
              onPress={showAbout}
            />
            <View style={styles.separator} />
            <MenuRow
              icon="trash-outline"
              label="Reset all data"
              danger
              onPress={confirmReset}
            />
          </View>
        </View>

        <PrimaryButton
          title="Plan another trip"
          icon="add"
          onPress={() => navigation.navigate('Trips')}
          style={styles.cta}
        />

        <AppText variant="caption" color={colors.faint} align="center" style={styles.version}>
          Wanderly 1.0.0 · React Native + Expo
        </AppText>
      </ScrollView>
    </SafeAreaView>
  );
}

function StatCard({ icon, value, label }) {
  return (
    <View style={[styles.statCard, shadow.soft]}>
      <Ionicons name={icon} size={18} color={colors.primary} />
      <AppText variant="h1" style={styles.statValue}>
        {value}
      </AppText>
      <AppText variant="caption" color={colors.muted}>
        {label.toUpperCase()}
      </AppText>
    </View>
  );
}

function InfoRow({ icon, label, value }) {
  return (
    <View style={styles.infoRow}>
      <Ionicons name={icon} size={17} color={colors.muted} />
      <AppText variant="small" color={colors.inkSoft} style={styles.infoLabel}>
        {label}
      </AppText>
      <AppText variant="smallStrong">{value}</AppText>
    </View>
  );
}

function MenuRow({ icon, label, onPress, danger }) {
  return (
    <PressableScale onPress={onPress} style={styles.menuRow}>
      <Ionicons name={icon} size={18} color={danger ? colors.danger : colors.primary} />
      <AppText variant="bodyStrong" color={danger ? colors.danger : colors.ink} style={styles.menuLabel}>
        {label}
      </AppText>
      <Ionicons name="chevron-forward" size={16} color={colors.faint} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  content: {
    paddingHorizontal: 20,
    paddingTop: 10,
    paddingBottom: 150,
    gap: 20,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
  },
  avatar: {
    width: 62,
    height: 62,
    borderRadius: 31,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.soft,
  },
  headerCopy: {
    gap: 1,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  statCard: {
    flexGrow: 1,
    flexBasis: '45%',
    padding: 13,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    gap: 3,
  },
  statValue: {
    marginTop: 2,
  },
  section: {
    gap: 12,
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  savedRow: {
    gap: 10,
    paddingRight: 20,
  },
  savedCard: {
    width: 116,
    borderRadius: radius.md,
    overflow: 'hidden',
    backgroundColor: colors.surface,
  },
  savedImage: {
    width: '100%',
    height: 78,
  },
  savedFooter: {
    paddingHorizontal: 9,
    paddingVertical: 7,
    backgroundColor: colors.surface,
  },
  infoCard: {
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 13,
  },
  infoLabel: {
    flex: 1,
  },
  separator: {
    height: 1,
    backgroundColor: colors.line,
  },
  keyHint: {
    marginTop: -4,
  },
  menu: {
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    paddingHorizontal: 14,
  },
  menuRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingVertical: 15,
  },
  menuLabel: {
    flex: 1,
  },
  cta: {
    marginTop: 2,
  },
  version: {
    marginTop: -4,
  },
});

