import { Ionicons } from '@expo/vector-icons';
import { ActivityIndicator, StyleSheet, View } from 'react-native';

import { colors, radius, shadow } from '../theme';
import AppText from './AppText';
import PressableScale from './PressableScale';

const VARIANTS = {
  primary: {
    background: colors.primary,
    border: colors.primary,
    text: colors.white,
    icon: colors.white,
  },
  accent: {
    background: colors.accent,
    border: colors.accent,
    text: colors.white,
    icon: colors.white,
  },
  secondary: {
    background: colors.surface,
    border: colors.line,
    text: colors.ink,
    icon: colors.primary,
  },
  ghost: {
    background: 'transparent',
    border: 'transparent',
    text: colors.primary,
    icon: colors.primary,
  },
  danger: {
    background: colors.surface,
    border: '#F1CFC9',
    text: colors.danger,
    icon: colors.danger,
  },
};

export default function PrimaryButton({
  title,
  onPress,
  icon,
  variant = 'primary',
  disabled,
  loading,
  style,
  small,
  testID,
}) {
  const palette = VARIANTS[variant] || VARIANTS.primary;
  const muted = disabled || loading;

  return (
    <PressableScale
      testID={testID}
      accessibilityRole="button"
      disabled={muted}
      onPress={onPress}
      style={[
        styles.base,
        small && styles.small,
        {
          backgroundColor: palette.background,
          borderColor: palette.border,
          opacity: muted ? 0.55 : 1,
        },
        variant === 'primary' && !muted && shadow.float,
        style,
      ]}
    >
      <View style={styles.content}>
        {loading ? (
          <ActivityIndicator color={palette.text} size="small" />
        ) : (
          <>
            {icon ? <Ionicons name={icon} size={small ? 16 : 18} color={palette.icon} /> : null}
            <AppText variant={small ? 'smallStrong' : 'button'} color={palette.text}>
              {title}
            </AppText>
          </>
        )}
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: {
    height: 54,
    borderRadius: radius.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 22,
  },
  small: {
    height: 42,
    paddingHorizontal: 16,
  },
  content: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
});