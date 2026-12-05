/**
 * Design tokens for Wanderly.
 * Keeping colour, spacing and type in one place means every screen stays
 * consistent and a redesign only has to happen in this file.
 */

export const colors = {
  ink: '#10201C',
  inkSoft: '#3B4F49',
  muted: '#7E8F89',
  faint: '#A9B6B1',
  line: '#E9E2D5',
  bg: '#FAF7F1',
  surface: '#FFFFFF',
  surfaceAlt: '#F3EEE4',
  primary: '#12574F',
  primaryDark: '#0A3B36',
  primarySoft: '#E3EFEA',
  accent: '#EF7150',
  accentSoft: '#FCE7DF',
  gold: '#DFA54C',
  danger: '#C4453B',
  white: '#FFFFFF',
  overlay: 'rgba(9, 26, 23, 0.55)',
};

export const spacing = (n) => n * 4;

export const radius = {
  sm: 10,
  md: 16,
  lg: 22,
  xl: 28,
  pill: 999,
};

export const fonts = {
  regular: 'Manrope_400Regular',
  medium: 'Manrope_500Medium',
  semibold: 'Manrope_600SemiBold',
  bold: 'Manrope_700Bold',
  extrabold: 'Manrope_800ExtraBold',
};

export const shadow = {
  card: {
    shadowColor: '#1B2B26',
    shadowOpacity: 0.08,
    shadowRadius: 18,
    shadowOffset: { width: 0, height: 8 },
    elevation: 4,
  },
  soft: {
    shadowColor: '#1B2B26',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 2,
  },
  float: {
    shadowColor: '#0A3B36',
    shadowOpacity: 0.22,
    shadowRadius: 22,
    shadowOffset: { width: 0, height: 14 },
    elevation: 12,
  },
};