import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useMemo, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  TextInput,
  useWindowDimensions,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import AppText from '../components/AppText';
import Chip from '../components/Chip';
import DestinationCard from '../components/DestinationCard';
import IconButton from '../components/IconButton';
import PressableScale from '../components/PressableScale';
import SectionHeader from '../components/SectionHeader';
import { useTrips } from '../context/TripsContext';
import { CATEGORIES, DESTINATIONS } from '../data/destinations';
import { colors, fonts, radius, shadow } from '../theme';

function greeting() {
  const hour = new Date().getHours();
  if (hour < 12) return 'Good morning';
  if (hour < 18) return 'Good afternoon';
  return 'Good evening';
}

export default function ExploreScreen({ navigation }) {
  const { width } = useWindowDimensions();
  const { favourites, toggleFavourite, trips } = useTrips();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');

  const cardWidth = Math.min(width * 0.8, 340);

  const filtered = useMemo(() => {
    const term = query.trim().toLowerCase();
    return DESTINATIONS.filter((destination) => {
      const matchesCategory = category === 'All' || destination.category === category;
      const matchesTerm =
        !term ||
        destination.name.toLowerCase().includes(term) ||
        destination.country.toLowerCase().includes(term) ||
        destination.category.toLowerCase().includes(term) ||
        destination.highlights.some((highlight) => highlight.toLowerCase().includes(term));
      return matchesCategory && matchesTerm;
    });
  }, [category, query]);

  const featured = useMemo(() => DESTINATIONS.filter((item) => item.rating >= 4.8), []);
  const isSearching = query.trim().length > 0;

  return (
    <SafeAreaView style={styles.safe} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.header}>
          <View style={styles.headerCopy}>
            <AppText variant="label" color={colors.primary}>
              {greeting()}
            </AppText>
            <AppText variant="display" style={styles.title}>
              Where to next?
            </AppText>
          </View>
          <PressableScale
            onPress={() => navigation.navigate('Trips')}
            style={[styles.tripBadge, shadow.soft]}
            accessibilityLabel="Open my trips"
          >
            <Ionicons name="briefcase-outline" size={20} color={colors.primary} />
            {trips.length > 0 ? (
              <View style={styles.badge}>
                <AppText variant="caption" color={colors.white} style={styles.badgeText}>
                  {trips.length}
                </AppText>
              </View>
            ) : null}
          </PressableScale>
        </View>

        <View style={[styles.search, shadow.soft]}>
          <Ionicons name="search" size={19} color={colors.muted} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search places, countries, moments"
            placeholderTextColor={colors.faint}
            style={styles.searchInput}
            returnKeyType="search"
            autoCorrect={false}
          />
          {query.length > 0 ? (
            <IconButton
              name="close"
              size={28}
              iconSize={15}
              variant="light"
              onPress={() => setQuery('')}
              accessibilityLabel="Clear search"
            />
          ) : null}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chips}
        >
          {CATEGORIES.map((item) => (
            <Chip
              key={item}
              label={item}
              selected={category === item}
              onPress={() => setCategory(item)}
            />
          ))}
        </ScrollView>

        {!isSearching ? (
          <View style={styles.section}>
            <SectionHeader
              title="Handpicked for you"
              subtitle="Ten places worth the flight"
              actionLabel={`${DESTINATIONS.length} places`}
              onAction={() => setCategory('All')}
            />
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              snapToInterval={cardWidth + 14}
              decelerationRate="fast"
              contentContainerStyle={styles.carousel}
            >
              {featured.map((destination) => (
                <DestinationCard
                  key={destination.id}
                  destination={destination}
                  width={cardWidth}
                  isFavourite={favourites.includes(destination.id)}
                  onFavourite={() => toggleFavourite(destination.id)}
                  onPress={() => navigation.navigate('Destination', { id: destination.id })}
                />
              ))}
            </ScrollView>
          </View>
        ) : null}

        {!isSearching ? (
          <PressableScale
            onPress={() => navigation.navigate('Nearby')}
            style={[styles.nearbyBanner, shadow.card]}
          >
            <LinearGradient
              colors={[colors.primary, colors.primaryDark]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={StyleSheet.absoluteFill}
            />
            <View style={styles.nearbyIcon}>
              <Ionicons name="navigate" size={20} color={colors.white} />
            </View>
            <View style={styles.nearbyCopy}>
              <AppText variant="h3" color={colors.white}>
                Already travelling?
              </AppText>
              <AppText variant="small" color="rgba(255,255,255,0.75)">
                Rank these places by how far they are from you.
              </AppText>
            </View>
            <Ionicons name="arrow-forward" size={18} color={colors.white} />
          </PressableScale>
        ) : null}

        <View style={styles.section}>
          <SectionHeader
            title={isSearching ? 'Search results' : 'All destinations'}
            subtitle={
              isSearching
                ? `${filtered.length} ${filtered.length === 1 ? 'match' : 'matches'} for “${query.trim()}”`
                : `${filtered.length} places in the collection`
            }
          />
          <View style={styles.list}>
            {filtered.map((destination) => (
              <DestinationCard
                key={destination.id}
                variant="row"
                destination={destination}
                isFavourite={favourites.includes(destination.id)}
                onFavourite={() => toggleFavourite(destination.id)}
                onPress={() => navigation.navigate('Destination', { id: destination.id })}
              />
            ))}
            {filtered.length === 0 ? (
              <View style={styles.noResults}>
                <Ionicons name="search-outline" size={26} color={colors.muted} />
                <AppText variant="bodyStrong" style={styles.noResultsTitle}>
                  Nothing matched that
                </AppText>
                <AppText variant="small" color={colors.muted} align="center">
                  Try a country, a city or a category such as “Beach”.
                </AppText>
              </View>
            ) : null}
          </View>
        </View>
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
    paddingBottom: 130,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 10,
    gap: 12,
  },
  headerCopy: {
    flex: 1,
  },
  title: {
    marginTop: 2,
  },
  tripBadge: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  badge: {
    position: 'absolute',
    top: 6,
    right: 6,
    minWidth: 16,
    height: 16,
    borderRadius: 8,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 3,
  },
  badgeText: {
    fontSize: 9,
    lineHeight: 12,
  },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginHorizontal: 20,
    marginTop: 20,
    paddingLeft: 16,
    paddingRight: 6,
    height: 56,
    borderRadius: 18,
    backgroundColor: colors.surface,
  },
  searchInput: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 14.5,
    color: colors.ink,
    paddingVertical: 0,
  },
  chips: {
    gap: 8,
    paddingHorizontal: 20,
    paddingVertical: 18,
  },
  section: {
    marginTop: 8,
    paddingHorizontal: 20,
    gap: 14,
  },
  carousel: {
    gap: 14,
    paddingRight: 20,
    paddingVertical: 2,
  },
  nearbyBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginHorizontal: 20,
    marginTop: 24,
    padding: 16,
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  nearbyIcon: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.16)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nearbyCopy: {
    flex: 1,
    gap: 2,
  },
  list: {
    gap: 10,
  },
  noResults: {
    alignItems: 'center',
    gap: 4,
    paddingVertical: 30,
  },
  noResultsTitle: {
    marginTop: 8,
  },
});