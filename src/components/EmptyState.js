import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { colors, radius } from '../theme';
import AppText from './AppText';
import PrimaryButton from './PrimaryButton';

export default function EmptyState({
  icon = 'compass-outline',
  title,
  description,
  actionLabel,
  onAction,
  compact,
}) {
  return (
    <View style={[styles.container, compact && styles.compact]}>
      <View style={styles.iconWrap}>
        <Ionicons name={icon} size={28} color={colors.primary} />
      </View>
      <AppText variant="h3" align="center">
        {title}
      </AppText>
      {description ? (
        <AppText variant="small" color={colors.muted} align="center" style={styles.description}>
          {description}
        </AppText>
      ) : null}
      {actionLabel ? (
        <PrimaryButton
          title={actionLabel}
          onPress={onAction}
          icon="add"
          small
          style={styles.button}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    paddingVertical: 36,
    paddingHorizontal: 28,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.line,
    borderStyle: 'dashed',
    backgroundColor: 'rgba(255,255,255,0.55)',
  },
  compact: {
    paddingVertical: 26,
  },
  iconWrap: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  description: {
    marginTop: 6,
    maxWidth: 260,
  },
  button: {
    marginTop: 18,
  },
});