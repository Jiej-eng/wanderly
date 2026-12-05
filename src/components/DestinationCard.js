import { Ionicons } from '@expo/vector-icons';
import { Image } from 'expo-image';
import { LinearGradient } from 'expo-linear-gradient';
import { StyleSheet, View } from 'react-native';

import { colors, radius, shadow } from '../theme';
import AppText from './AppText';
import IconButton from './IconButton';
import PressableScale from './PressableScale';

/**
 * Two presentations of the same destination:
 *  - "featured": tall image card used in the horizontal carousel
 *  - "row": compact list card used under the category filter
 */
export default function DestinationCard({
  destination,
  variant = 'featured',
  width,
  onPress,
  onFavourite,
  isFavourite,
}) {
  if (variant === 'row') {
    return (
      <PressableScale
        testID={`destination-${destination.id}`}
        onPress={onPress}
        style={[styles.row, shadow.soft]}
      >
        <Image
          source={destination.image}
          style={styles.rowImage}
          contentFit="cover"
          transition={250}
        />
        <View style={styles.rowBody}>
          <AppText variant="h3" numberOfLines={1}>
            {destination.name}
          </AppText>
          <AppText variant="small" color={colors.muted} numberOfLines={1}>
            {destination.country} · {destination.category}
          </AppText>
          <View style={styles.rowMeta}>
            <Ionicons name="star" size={12} color={colors.gold} />
            <AppText variant="caption" color={colors.inkSoft}>
              {destination.rating.toFixed(1)}
            </AppText>
            <View style={styles.dot} />
            <AppText variant="caption" color={colors.muted}>
              {destination.bestSeason}
            </AppText>
          </View>
        </View>
        <IconButton
          name={isFavourite ? 'heart' : 'heart-outline'}
          variant="light"
          size={36}
          iconSize={17}
          onPress={onFavourite}
          accessibilityLabel={
            isFavourite ? `Remove ${destination.name} from favourites` : `Save ${destination.name}`
          }
          style={styles.rowHeart}
        />
      </PressableScale>
    );
  }

  return (
    <PressableScale
      testID={`destination-${destination.id}`}
      onPress={onPress}
      style={[styles.featured, { width }, shadow.card]}
    >
      <Image
        source={destination.image}
        style={StyleSheet.absoluteFill}
        contentFit="cover"
        transition={300}
      />
      <LinearGradient
        colors={['rgba(9,26,23,0.05)', 'rgba(9,26,23,0.15)', 'rgba(9,26,23,0.86)']}
        locations={[0, 0.45, 1]}
        style={StyleSheet.absoluteFill}
      />
      <View style={styles.featuredTop}>
        <View style={styles.ratingPill}>
          <Ionicons name="star" size={12} color={colors.gold} />
          <AppText variant="caption" color={colors.white}>
            {destination.rating.toFixed(1)}
          </AppText>
        </View>
        <IconButton
          name={isFavourite ? 'heart' : 'heart-outline'}
          variant="dark"
          size={38}
          iconSize={18}
          onPress={onFavourite}
          accessibilityLabel={
            isFavourite ? `Remove ${destination.name} from favourites` : `Save ${destination.name}`
          }
        />
      </View>
      <View style={styles.featuredBottom}>
        <AppText variant="label" color="rgba(255,255,255,0.82)">
          {destination.country}
        </AppText>
        <AppText variant="title" color={colors.white} numberOfLines={1} style={styles.featuredTitle}>
          {destination.name}
        </AppText>
        <AppText
          variant="small"
          color="rgba(255,255,255,0.78)"
          numberOfLines={1}
          style={styles.featuredTagline}
        >
          {destination.tagline}
        </AppText>
        <View style={styles.arrowCircle}>
          <Ionicons name="arrow-forward" size={18} color={colors.primaryDark} />
        </View>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  featured: {
    height: 258,
    borderRadius: radius.xl,
    overflow: 'hidden',
    backgroundColor: colors.surfaceAlt,
    justifyContent: 'space-between',
  },
  featuredTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 14,
  },
  ratingPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: radius.pill,
    backgroundColor: 'rgba(9,26,23,0.45)',
  },
  featuredBottom: {
    padding: 18,
    paddingRight: 66,
    gap: 3,
  },
  featuredTitle: {
    marginTop: 1,
  },
  featuredTagline: {
    marginTop: 1,
  },
  arrowCircle: {
    position: 'absolute',
    right: 16,
    bottom: 14,
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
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
    width: 86,
    height: 86,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceAlt,
  },
  rowBody: {
    flex: 1,
    gap: 2,
  },
  rowMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    marginTop: 4,
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: colors.faint,
    marginHorizontal: 2,
  },
  rowHeart: {
    marginRight: 2,
  },
});
