import { StyleSheet, View } from 'react-native';

import { colors, radius } from '../theme';
import AppText from './AppText';

export const STATUS_META = {
  planned: { label: 'Planned', color: colors.primary, background: colors.primarySoft },
  ongoing: { label: 'Travelling', color: colors.accent, background: colors.accentSoft },
  completed: { label: 'Completed', color: colors.inkSoft, background: colors.surfaceAlt },
};

export default function StatusPill({ status = 'planned', style }) {
  const meta = STATUS_META[status] || STATUS_META.planned;
  return (
    <View style={[styles.pill, { backgroundColor: meta.background }, style]}>
      <View style={[styles.dot, { backgroundColor: meta.color }]} />
      <AppText variant="caption" color={meta.color}>
        {meta.label}
      </AppText>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: radius.pill,
    alignSelf: 'flex-start',
  },
  dot: {
    width: 5,
    height: 5,
    borderRadius: 3,
  },
});