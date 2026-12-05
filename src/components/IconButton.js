import { Ionicons } from '@expo/vector-icons';
import { StyleSheet } from 'react-native';

import { colors, radius, shadow } from '../theme';
import PressableScale from './PressableScale';

const VARIANTS = {
  light: { background: colors.surface, icon: colors.ink },
  frost: { background: 'rgba(255,255,255,0.86)', icon: colors.ink },
  dark: { background: 'rgba(16,32,28,0.55)', icon: colors.white },
  accent: { background: colors.accent, icon: colors.white },
};

export default function IconButton({
  name,
  onPress,
  variant = 'light',
  size = 42,
  iconSize = 20,
  style,
  accessibilityLabel,
}) {
  const palette = VARIANTS[variant] || VARIANTS.light;

  return (
    <PressableScale
      accessibilityLabel={accessibilityLabel}
      onPress={onPress}
      style={[
        styles.base,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: palette.background,
        },
        variant === 'light' && shadow.soft,
        style,
      ]}
    >
      <Ionicons name={name} size={iconSize} color={palette.icon} />
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.pill,
  },
});