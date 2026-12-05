import { Ionicons } from '@expo/vector-icons';
import { StyleSheet } from 'react-native';

import { colors, radius } from '../theme';
import AppText from './AppText';
import PressableScale from './PressableScale';

export default function Chip({ label, selected, onPress, icon, tone = 'default', style, testID }) {
  const isAccent = tone === 'accent';

  return (
    <PressableScale
      testID={testID}
      onPress={onPress}
      style={[
        styles.base,
        {
          backgroundColor: selected ? colors.primary : colors.surface,
          borderColor: selected ? colors.primary : colors.line,
        },
        isAccent && !selected && { backgroundColor: colors.accentSoft, borderColor: colors.accentSoft },
        style,
      ]}
    >
      {icon ? (
        <Ionicons
          name={icon}
          size={14}
          color={selected ? colors.white : isAccent ? colors.accent : colors.inkSoft}
        />
      ) : null}
      <AppText
        variant="smallStrong"
        color={selected ? colors.white : isAccent ? colors.accent : colors.inkSoft}
      >
        {label}
      </AppText>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  base: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 15,
    height: 38,
    borderRadius: radius.pill,
    borderWidth: 1,
  },
});