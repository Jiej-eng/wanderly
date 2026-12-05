import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { useMemo } from 'react';
import {
  ActivityIndicator,
  Linking,
  ScrollView,
  StyleSheet,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import AppText from '../components/AppText';
import EmptyState from '../components/EmptyState';
import IconButton from '../components/IconButton';
import PressableScale from '../components/PressableScale';
import PrimaryButton from '../components/PrimaryButton';
import { DESTINATIONS } from '../data/destinations';
import { useCurrentLocation } from '../hooks/useCurrentLocation';
import { colors, radius, shadow } from '../theme';
import { formatDistance, haversineKm } from '../utils/distance';
import { timeAgo } from '../utils/date';

export default function NearbyScreen({ navigation }) {
  const { status, coords, place, accuracy, updatedAt, message, refresh } = useCurrentLocation();

  const ranked = useMemo(() => {
    if (!coords) return [];
    return DESTINATIONS.map((destination) => ({
      ...destination,
      distance: haversineKm(coords, { lat: destination.lat, lng: destination.lng }),
    })).sort((a, b) => a.distance - b.distance);
  }, [coords]);

  const locationLabel = place?.city || place?.region || 'Location found';
  const subtitle = place?.country || 'Coordinates from your device';

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <AppText variant="label" color={colors.primary}>
            Around you
          </AppText>
          <AppText variant="display">Near me</AppText>
          <AppText variant="small" color={colors.muted} style={styles.headerSub}>
            Sorted by straight-line distance from your GPS position.
          </AppText>
        </View>

        {status === 'denied' || status === 'error' ? (
          <View style={[styles.stateCard, shadow.soft]}>
            <View style={styles.stateIcon}>
              <Ionicons
                name={status === 'denied' ? 'lock-closed-outline' : 'location-outline'}
                size={24}
                color={colors.primary}
              />
            </View>
            <AppText variant="h3">
              {status === 'denied' ? 'Location is off' : 'No GPS fix yet'}
            </AppText>
            <AppText variant="small" color={colors.muted} align="center" style={styles.stateText}>
              {message}
            </AppText>
            <PrimaryButton
              title={status === 'denied' ? 'Try again' : 'Retry'}
              icon="refresh"
              small
              onPress={refresh}
              style={styles.stateButton}
            />
            {status === 'denied' ? (
              <PressableScale onPress={() => Linking.openSettings()} style={styles.settingsLink}>
                <AppText variant="smallStrong" color={colors.primary}>
                  Open system settings
                </AppText>
              </PressableScale>
            ) : null}
          </View>
        ) : (
          <View style={[styles.locationCard, shadow.card]}>
            <LinearGradient
              colors={[colors.primary, colors.primaryDark]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.locationTop}>
              <View style={styles.pulse}>
                <View style={styles.pulseCore} />
              </View>
              <View style={styles.locationCopy}>
                <AppText variant="label" color="rgba(255,255,255,0.7)">
                  {status === 'loading' ? 'Locating...' : 'You are in'}
                </AppText>
                <AppText variant="h1" color={colors.white} numberOfLines={1}>
                  {status === 'loading' ? 'Finding you' : locationLabel}
                </AppText>
                <AppText variant="small" color="rgba(255,255,255,0.75)">
                  {subtitle}
                </AppText>
              </View>
              <IconButton
                name="refresh"
                variant="dark"
                size={40}
                iconSize={18}
                onPress={refresh}
                accessibilityLabel="Refresh location"
              />
            </View>

            <View style={styles.coordsRow}>
              <View style={styles.coordBox}>
                <AppText variant="caption" color="rgba(255,255,255,0.65)">
                  LATITUDE
                </AppText>
                <AppText variant="smallStrong" color={colors.white}>
                  {coords ? coords.lat.toFixed(4) : '--'}
                </AppText>
              </View>
              <View style={styles.coordBox}>
                <AppText variant="caption" color="rgba(255,255,255,0.65)">
                  LONGITUDE
                </AppText>
                <AppText variant="smallStrong" color={colors.white}>
                  {coords ? coords.lng.toFixed(4) : '--'}
                </AppText>
              </View>
              <View style={styles.coordBox}>
                <AppText variant="caption" color="rgba(255,255,255,0.65)">
                  ACCURACY
                </AppText>
                <AppText variant="smallStrong" color={colors.white}>
                  {accuracy ? `± ${Math.round(accuracy)} m` : '--'}
                </AppText>
              </View>
            </View>

            <View style={styles.locationFooter}>
              {status === 'loading' ? (
                <ActivityIndicator color={colors.white} size="small" />
              ) : (
                <Ionicons name="checkmark-circle" size={15} color="#8FE3C6" />
              )}
              <AppText variant="caption" color="rgba(255,255,255,0.75)">
                {status === 'loading' ? 'Requesting permission and GPS fix' : `Updated ${timeAgo(updatedAt)}`}
              </AppText>
            </View>
          </View>
        )}

        {ranked.length > 0 ? (
          <View style={styles.listSection}>
            <View style={styles.listHeader}>
              <AppText variant="h2">Closest to you</AppText>
              <AppText variant="caption" color={colors.muted}>
                {ranked.length} PLACES
              </AppText>
            </View>
            <View style={styles.list}>
              {ranked.map((destination, index) => (
                <PressableScale
                  key={destination.id}
                  onPress={() => navigation.navigate('Destination', { id: destination.id })}
                  style={[styles.row, shadow.soft]}
                >
                  <Image source={destination.image} style={styles.rowImage} contentFit="cover" transition={200} />
                  <View style={styles.rowBody}>
                    <View style={styles.rowTitleLine}>
                      <AppText variant="h3" numberOfLines={1} style={styles.rowName}>
                        {destination.name}
                      </AppText>
                      {index === 0 ? (
                        <View style={styles.closestTag}>
                          <AppText variant="caption" color={colors.primary}>
                            Closest
                          </AppText>
                        </View>
                      ) : null}
                    </View>
                    <AppText variant="small" color={colors.muted}>
                      {destination.country} · {destination.category}
                    </AppText>
                  </View>
                  <View style={styles.distance}>
                    <AppText variant="bodyStrong" color={colors.primary}>
                      {formatDistance(destination.distance)}
                    </AppText>
                    <AppText variant="caption" color={colors.faint}>
                      AWAY
                    </AppText>
                  </View>
                </PressableScale>
              ))}
            </View>
          </View>
        ) : status === 'ready' ? (
          <EmptyState
            icon="map-outline"
            title="Nowhere in range"
            description="We could not compare your position with the guide. Try refreshing."
            actionLabel="Refresh"
            onAction={refresh}
          />
        ) : null}

        <AppText variant="caption" color={colors.faint} align="center" style={styles.disclaimer}>
          Distances are calculated with the Haversine formula and do not include travel routes.
        </AppText>
      </ScrollView>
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
    paddingBottom: 130,
    gap: 20,
  },
  header: {
    paddingTop: 10,
    gap: 2,
  },
  headerSub: {
    marginTop: 6,
    maxWidth: 300,
  },
  locationCard: {
    borderRadius: radius.xl,
    padding: 18,
    overflow: 'hidden',
    gap: 16,
  },
  locationTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  pulse: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  pulseCore: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#8FE3C6',
  },
  locationCopy: {
    flex: 1,
    gap: 1,
  },
  coordsRow: {
    flexDirection: 'row',
    gap: 10,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderRadius: radius.md,
    padding: 12,
  },
  coordBox: {
    flex: 1,
    gap: 3,
  },
  locationFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  stateCard: {
    alignItems: 'center',
    padding: 24,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    gap: 6,
  },
  stateIcon: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 6,
  },
  stateText: {
    maxWidth: 260,
    marginTop: 2,
  },
  stateButton: {
    marginTop: 12,
  },
  settingsLink: {
    marginTop: 10,
    paddingVertical: 4,
  },
  listSection: {
    gap: 12,
  },
  listHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  list: {
    gap: 10,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    padding: 10,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
  },
  rowImage: {
    width: 64,
    height: 64,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
  },
  rowBody: {
    flex: 1,
    gap: 2,
  },
  rowTitleLine: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  rowName: {
    flexShrink: 1,
  },
  closestTag: {
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: radius.pill,
    backgroundColor: colors.primarySoft,
  },
  distance: {
    alignItems: 'flex-end',
    gap: 1,
  },
  disclaimer: {
    marginTop: 2,
    paddingHorizontal: 20,
  },
});