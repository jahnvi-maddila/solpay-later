import React from 'react';
import { StyleSheet, View, ViewProps } from 'react-native';
import { colors, radii, shadow } from '@/theme';

type Props = ViewProps & {
  variant?: 'flat' | 'elevated' | 'outline';
  padding?: number;
};

export function Card({
  style,
  children,
  variant = 'flat',
  padding = 18,
  ...rest
}: Props) {
  return (
    <View
      style={[
        styles.card,
        { padding },
        variant === 'elevated' && styles.elevated,
        variant === 'outline' && styles.outline,
        style,
      ]}
      {...rest}
    >
      {children}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
  },
  elevated: { ...shadow.card, borderWidth: 0 },
  outline: { backgroundColor: 'transparent', borderColor: colors.borderStrong },
});
