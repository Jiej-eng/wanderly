import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import { ScrollView, StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import AppText from '../components/AppText';
import IconButton from '../components/IconButton';
import PressableScale from '../components/PressableScale';
import PrimaryButton from '../components/PrimaryButton';
import { useTrips } from '../context/TripsContext';
import { getDestination } from '../data/destinations';
import { colors, radius, shadow } from '../theme';

export default function DestinationScreen({ route, navigation }) {
  const { id } = route.params;
  const destination = getDestination(id);
  const insets = useSafeAreaInsets();
  const { favourites, toggleFavourite } = useTrips();

  if (!destination) {
    return (
      <View style={styles.missing}>
        <AppText variant="h2">This place is no longer in the guide</AppText>
        <PrimaryButton title="Back to explore" onPress={() => navigation.goBack()} style={{ marginTop: 16 }} />
      </View>
    );
  }

  const isFavourite = favourites.includes(destination.id);

  return (
    <View style={styles.container}>
      <StatusBar style="light" />
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scroll}>
        <View style={styles.hero}>
          <Image source={destination.image} style={StyleSheet.absoluteFill} contentFit="cover" transition={250} />
          <LinearGradient
            colors={['rgba(9,26,23,0.45)', 'rgba(9,26,23,0.05)', 'rgba(9,26,23,0.75)']}
            locations={[0, 0.45, 1]}
            style={StyleSheet.absoluteFill}
          />
          <View style={[styles.heroActions, { paddingTop: insets.top + 8 }]}>
            <IconButton name="arrow-back" variant="frost" onPress={() => navigation.goBack()} accessibilityLabel="Go back" />
            <IconButton
              name={isFavourite ? 'heart' : 'heart-outline'}
              variant="frost"
              onPress={() => toggleFavourite(destination.id)}
              accessibilityLabel={isFavourite ? 'Remove from favourites' : 'Save to favourites'}
            />
          </View>
          <View style={styles.heroCopy}>
            <View style={styles.heroTags}>
              <View style={styles.heroTag}>
                <AppText variant="caption" color={colors.white}>
                  {destination.category}
                </AppText>
              </View>
              <View style={styles.rating}>
                <Ionicons name="star" size={13} color={colors.gold} />
                <AppText variant="caption" color={colors.white}>
                  {destination.rating.toFixed(1)}
                </AppText>
                <AppText variant="caption" color="rgba(255,255,255,0.7)">
                  ({destination.reviews.toLocaleString('en-GB')})
                </AppText>
              </View>
            </View>
            <AppText variant="display" color={colors.white}>
              {destination.name}
            </AppText>
            <View style={styles.locationRow}>
              <Ionicons name="location-outline" size={15} color="rgba(255,255,255,0.85)" />
              <AppText variant="small" color="rgba(255,255,255,0.85)">
                {destination.country}
              </AppText>
            </View>
          </View>
        </View>

        <View style={styles.sheet}>
          <View style={styles.stats}>
            <Stat icon="sunny-outline" label="Best time" value={destination.bestSeason} />
            <View style={styles.divider} />
            <Stat icon="wallet-outline" label="Daily budget" value={destination.budget} />
            <View style={styles.divider} />
            <Stat icon="calendar-outline" label="Ideal stay" value={destination.idealStay} />
          </View>

          <View style={styles.section}>
            <AppText variant="h2">Why go</AppText>
            <AppText variant="body" color={colors.inkSoft} style={styles.paragraph}>
              {destination.about}
            </AppText>
          </View>

          <View style={styles.section}>
            <AppText variant="h2">Don't miss</AppText>
            <View style={styles.highlights}>
              {destination.highlights.map((highlight) => (
                <View key={highlight} style={styles.highlight}>
                  <Ionicons name="sparkles" size={12} color={colors.primary} />
                  <AppText variant="smallStrong" color={colors.inkSoft}>
                    {highlight}
                  </AppText>
                </View>
              ))}
            </View>
          </View>

          <View style={styles.tipCard}>
            <View style={styles.tipIcon}>
              <Ionicons name="bulb-outline" size={18} color={colors.accent} />
            </View>
            <View style={styles.tipCopy}>
              <AppText variant="label" color={colors.accent}>
                Local tip
              </AppText>
              <AppText variant="small" color={colors.inkSoft} style={styles.tipText}>
                {destination.tip}
              </AppText>
            </View>
          </View>

          <View style={styles.ctaCard}>
            <AppText variant="h3">Ready when you are</AppText>
            <AppText variant="small" color={colors.muted} style={styles.ctaText}>
              Save this place to your trips with dates, notes and photos. Everything stays on your
              device, even offline.
            </AppText>
            <PrimaryButton
              title="Plan this trip"
              icon="add"
              onPress={() =>
                navigation.navigate('TripForm', {
                  destinationId: destination.id,
                  nights: destination.recommendedNights,
                })
              }
              style={styles.ctaButton}
            />
          </View>
        </View>
      </ScrollView>

      <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 12) }]}>
        <View style={styles.priceCopy}>
          <AppText variant="caption" color={colors.muted}>
            FROM
          </AppText>
          <AppText variant="h3">{destination.budget}</AppText>
        </View>
        <PressableScale
          onPress={() =>
            navigation.navigate('TripForm', {
              destinationId: destination.id,
              nights: destination.recommendedNights,
            })
          }
          style={styles.bottomButton}
        >
          <Ionicons name="calendar" size={17} color={colors.white} />
          <AppText variant="button" color={colors.white}>
            Add to my trips
          </AppText>
        </PressableScale>
      </View>
    </View>
  );
}

function Stat({ icon, label, value }) {
  return (
    <View style={styles.stat}>
      <Ionicons name={icon} size={17} color={colors.primary} />
      <AppText variant="caption" color={colors.muted} style={styles.statLabel}>
        {label}
      </AppText>
      <AppText variant="smallStrong" style={styles.statValue}>
        {value}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  scroll: {
    paddingBottom: 120,
  },
  hero: {
    height: 400,
    justifyContent: 'space-between',
    backgroundColor: colors.primaryDark,
  },
  heroActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 18,
  },
  heroCopy: {
    padding: 20,
    paddingBottom: 46,
    gap: 4,
  },
  heroTags: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginBottom: 6,
  },
  heroTag: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(255,255,255,0.2)',
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(9,26,23,0.4)',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginTop: 2,
  },
  sheet: {
    marginTop: -26,
    borderTopLeftRadius: 30,
    borderTopRightRadius: 30,
    backgroundColor: colors.bg,
    paddingTop: 22,
    paddingHorizontal: 20,
    gap: 26,
  },
  stats: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    paddingVertical: 4,
    ...shadow.soft,
  },
  stat: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: 16,
    paddingVertical: 11,
  },
  statLabel: {
    flex: 1,
  },
  statValue: {
    fontSize: 13,
    lineHeight: 18,
    textAlign: 'right',
    flexShrink: 1,
  },
  divider: {
    height: 1,
    marginHorizontal: 16,
    backgroundColor: colors.line,
  },
  section: {
    gap: 10,
  },
  paragraph: {
    lineHeight: 24,
  },
  highlights: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  highlight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 9,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  tipCard: {
    flexDirection: 'row',
    gap: 12,
    padding: 16,
    borderRadius: radius.lg,
    backgroundColor: colors.accentSoft,
  },
  tipIcon: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.7)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  tipCopy: {
    flex: 1,
    gap: 4,
  },
  tipText: {
    lineHeight: 20,
  },
  ctaCard: {
    padding: 18,
    borderRadius: radius.lg,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
  },
  ctaText: {
    marginTop: 4,
  },
  ctaButton: {
    marginTop: 16,
  },
  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 20,
    paddingTop: 14,
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.line,
  },
  priceCopy: {
    gap: 1,
  },
  bottomButton: {
    flex: 1,
    height: 54,
    borderRadius: radius.pill,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    ...shadow.float,
  },
  missing: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 30,
    backgroundColor: colors.bg,
  },
});
