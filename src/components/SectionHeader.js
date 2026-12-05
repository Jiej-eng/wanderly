import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, View } from 'react-native';

import { colors } from '../theme';
import AppText from './AppText';
import PressableScale from './PressableScale';

export default function SectionHeader({ title, subtitle, actionLabel, onAction, style }) {
  return (
    <View style={[styles.container, style]}>
      <View style={styles.copy}>
        <AppText variant="h2">{title}</AppText>
        {subtitle ? (
          <AppText variant="small" color={colors.muted} style={styles.subtitle}>
            {subtitle}
          </AppText>
        ) : null}
      </View>
      {actionLabel ? (
        <PressableScale onPress={onAction} style={styles.action}>
          <AppText variant="smallStrong" color={colors.primary}>
            {actionLabel}
          </AppText>
          <Ionicons name="arrow-forward" size={14} color={colors.primary} />
        </PressableScale>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 12,
  },
  copy: {
    flex: 1,
  },
  subtitle: {
    marginTop: 3,
  },
  action: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingBottom: 3,
  },
});