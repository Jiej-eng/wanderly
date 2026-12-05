import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { colors, fonts, radius, shadow } from '../theme';
import AppText from './AppText';
import PressableScale from './PressableScale';

const ICONS = {
  Explore: { active: 'compass', inactive: 'compass-outline' },
  Nearby: { active: 'navigate', inactive: 'navigate-outline' },
  Trips: { active: 'briefcase', inactive: 'briefcase-outline' },
  Profile: { active: 'person', inactive: 'person-outline' },
};

const LABELS = {
  Explore: 'Explore',
  Nearby: 'Near me',
  Trips: 'Trips',
  Profile: 'Profile',
};

/** Floating tab bar so the artwork of each screen runs behind it. */
export default function BottomTabBar({ state, navigation }) {
  const insets = useSafeAreaInsets();

  return (
    <View pointerEvents="box-none" style={[styles.wrapper, { paddingBottom: Math.max(insets.bottom, 10) }]}>
      <View style={[styles.bar, shadow.float]}>
        {state.routes.map((route, index) => {
          const isFocused = state.index === index;
          const icon = ICONS[route.name] || ICONS.Explore;

          const onPress = () => {
            const event = navigation.emit({
              type: 'tabPress',
              target: route.key,
              canPreventDefault: true,
            });
            if (!isFocused && !event.defaultPrevented) {
              navigation.navigate(route.name);
            }
          };

          return (
            <PressableScale
              key={route.key}
              onPress={onPress}
              accessibilityRole="tab"
              accessibilityLabel={LABELS[route.name]}
              style={styles.item}
            >
              <View style={[styles.iconWrap, isFocused && styles.iconWrapActive]}>
                <Ionicons
                  name={isFocused ? icon.active : icon.inactive}
                  size={21}
                  color={isFocused ? colors.primary : colors.muted}
                />
              </View>
              <AppText
                style={[styles.label, isFocused && styles.labelActive]}
                color={isFocused ? colors.primary : colors.muted}
              >
                {LABELS[route.name]}
              </AppText>
            </PressableScale>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 18,
    paddingTop: 6,
    backgroundColor: 'transparent',
  },
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    height: 66,
    borderRadius: 26,
    backgroundColor: colors.surface,
    paddingHorizontal: 6,
  },
  item: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    height: '100%',
    borderRadius: radius.lg,
  },
  iconWrap: {
    width: 38,
    height: 30,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: {
    backgroundColor: colors.primarySoft,
  },
  label: {
    fontFamily: fonts.semibold,
    fontSize: 10.5,
    letterSpacing: 0.1,
  },
  labelActive: {
    fontFamily: fonts.bold,
  },
});