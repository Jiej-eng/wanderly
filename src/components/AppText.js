import { StyleSheet, Text } from 'react-native';

import { colors, fonts } from '../theme';

/**
 * Every piece of text in the app goes through this component, which keeps the
 * type scale consistent and makes a global font change a one-line edit.
 */
export default function AppText({
  variant = 'body',
  color = colors.ink,
  align,
  style,
  children,
  ...rest
}) {
  return (
    <Text
      style={[styles[variant] || styles.body, { color }, align && { textAlign: align }, style]}
      {...rest}
    >
      {children}
    </Text>
  );
}

const styles = StyleSheet.create({
  display: {
    fontFamily: fonts.extrabold,
    fontSize: 34,
    lineHeight: 40,
    letterSpacing: -1.2,
  },
  title: {
    fontFamily: fonts.extrabold,
    fontSize: 27,
    lineHeight: 33,
    letterSpacing: -0.8,
  },
  h1: {
    fontFamily: fonts.bold,
    fontSize: 23,
    lineHeight: 29,
    letterSpacing: -0.5,
  },
  h2: {
    fontFamily: fonts.bold,
    fontSize: 19,
    lineHeight: 25,
    letterSpacing: -0.3,
  },
  h3: {
    fontFamily: fonts.semibold,
    fontSize: 16.5,
    lineHeight: 22,
    letterSpacing: -0.2,
  },
  body: {
    fontFamily: fonts.regular,
    fontSize: 15,
    lineHeight: 23,
  },
  bodyStrong: {
    fontFamily: fonts.semibold,
    fontSize: 15,
    lineHeight: 23,
  },
  small: {
    fontFamily: fonts.regular,
    fontSize: 13,
    lineHeight: 19,
  },
  smallStrong: {
    fontFamily: fonts.semibold,
    fontSize: 13,
    lineHeight: 19,
  },
  caption: {
    fontFamily: fonts.semibold,
    fontSize: 12,
    lineHeight: 16,
    letterSpacing: 0.2,
  },
  label: {
    fontFamily: fonts.bold,
    fontSize: 11,
    lineHeight: 14,
    letterSpacing: 1.3,
    textTransform: 'uppercase',
  },
  button: {
    fontFamily: fonts.bold,
    fontSize: 15,
    lineHeight: 20,
    letterSpacing: 0.1,
  },
});