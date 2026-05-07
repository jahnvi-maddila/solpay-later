import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, radii, typography } from '@/theme';

type Tone =
  | 'default'
  | 'success'
  | 'warning'
  | 'danger'
  | 'solana'
  | 'accent'
  | 'plum'
  | 'ink';

const toneStyles: Record<Tone, { bg: string; fg: string }> = {
  default: { bg: colors.surfaceMuted, fg: colors.inkMuted },
  success: { bg: colors.successSoft, fg: colors.success },
  warning: { bg: colors.warningSoft, fg: colors.warning },
  danger: { bg: colors.dangerSoft, fg: colors.danger },
  solana: { bg: colors.solanaSoft, fg: colors.solana },
  accent: { bg: colors.accentSoft, fg: colors.accentDark },
  plum: { bg: colors.plumSoft, fg: colors.plum },
  ink: { bg: colors.ink, fg: colors.inkInverse },
};

export function Pill({
  label,
  tone = 'default',
  size = 'md',
}: {
  label: string;
  tone?: Tone;
  size?: 'sm' | 'md';
}) {
  const c = toneStyles[tone];
  return (
    <View
      style={[
        styles.pill,
        { backgroundColor: c.bg },
        size === 'sm' ? styles.sm : styles.md,
      ]}
    >
      <Text style={[styles.text, { color: c.fg }]}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  pill: { alignSelf: 'flex-start', borderRadius: radii.pill },
  sm: { paddingHorizontal: 8, paddingVertical: 3 },
  md: { paddingHorizontal: 10, paddingVertical: 5 },
  text: { ...typography.eyebrow, fontSize: 10 },
});
