import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, spacing, typography } from '@/theme';

type Props = {
  eyebrow?: string;
  title: string;
  action?: { label: string; onPress: () => void };
  subtitle?: string;
  align?: 'left' | 'center';
};

export function SectionHeader({
  eyebrow,
  title,
  subtitle,
  action,
  align = 'left',
}: Props) {
  return (
    <View
      style={[
        styles.row,
        align === 'center' && {
          alignItems: 'center',
          justifyContent: 'center',
        },
      ]}
    >
      <View style={{ flex: action ? 1 : undefined }}>
        {eyebrow ? <Text style={styles.eyebrow}>{eyebrow}</Text> : null}
        <Text
          style={[
            styles.title,
            align === 'center' && { textAlign: 'center' },
          ]}
        >
          {title}
        </Text>
        {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      </View>
      {action ? (
        <Pressable onPress={action.onPress} hitSlop={10}>
          <Text style={styles.action}>{action.label}</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginBottom: spacing.md,
  },
  eyebrow: {
    ...typography.eyebrow,
    color: colors.accent,
    marginBottom: 6,
  },
  title: { ...typography.h2, color: colors.ink },
  subtitle: {
    ...typography.caption,
    color: colors.inkMuted,
    marginTop: 4,
  },
  action: {
    ...typography.captionStrong,
    color: colors.ink,
    textDecorationLine: 'underline',
  },
});
