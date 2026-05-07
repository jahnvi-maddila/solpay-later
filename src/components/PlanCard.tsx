import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radii, shadow, spacing, typography } from '@/theme';
import type { BnplPlan } from '@/types';
import { formatRelativeDue, formatUsd } from '@/utils/format';
import { Pill } from './Pill';

type Props = {
  plan: BnplPlan;
  onPress: () => void;
};

export function PlanCard({ plan, onPress }: Props) {
  const paid = plan.installments.filter((i) => i.status === 'paid').length;
  const next = plan.installments.find((i) => i.status !== 'paid');
  const progress = paid / plan.installments.length;
  const remaining =
    plan.totalUsd - (plan.totalUsd * paid) / plan.installments.length;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        pressed && { opacity: 0.95, transform: [{ scale: 0.995 }] },
      ]}
    >
      <View style={styles.row}>
        <View style={[styles.thumb, { backgroundColor: plan.productBgColor }]}>
          <Text style={styles.emoji}>{plan.productEmoji}</Text>
        </View>
        <View style={styles.col}>
          <Text style={styles.brand}>{plan.productBrand.toUpperCase()}</Text>
          <Text style={styles.title} numberOfLines={1}>
            {plan.productTitle}
          </Text>
          <Text style={styles.totals}>
            {formatUsd(remaining)} of {formatUsd(plan.totalUsd)} left
          </Text>
        </View>
        {next ? (
          <Pill
            tone={next.status === 'overdue' ? 'danger' : 'accent'}
            label={formatRelativeDue(next.dueDate)}
            size="sm"
          />
        ) : (
          <Pill tone="success" label="Done" size="sm" />
        )}
      </View>

      <View style={styles.dotsRow}>
        {plan.installments.map((inst, i) => (
          <View
            key={inst.id}
            style={[styles.tickWrap, i === 0 && { marginLeft: 0 }]}
          >
            <View
              style={[
                styles.tick,
                inst.status === 'paid' ? styles.tickPaid : styles.tickPending,
              ]}
            />
            <Text
              style={[
                styles.tickLabel,
                inst.status === 'paid' && { color: colors.ink },
              ]}
            >
              {i + 1}
            </Text>
          </View>
        ))}
      </View>

      <View style={styles.progressTrack}>
        <View style={[styles.progressFill, { width: `${progress * 100}%` }]} />
      </View>

      <View style={styles.footer}>
        <Text style={styles.paidText}>
          {paid} of {plan.installments.length} paid
        </Text>
        <Text style={styles.detailsText}>Details →</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.soft,
  },
  row: { flexDirection: 'row', alignItems: 'center', marginBottom: spacing.lg },
  thumb: {
    width: 56,
    height: 56,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: spacing.md,
  },
  emoji: { fontSize: 28 },
  col: { flex: 1, marginRight: 8 },
  brand: { ...typography.eyebrow, color: colors.inkSubtle, fontSize: 10, marginBottom: 2 },
  title: { ...typography.h3, color: colors.ink },
  totals: { ...typography.caption, color: colors.inkMuted, marginTop: 4 },
  dotsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  tickWrap: { alignItems: 'center', flex: 1 },
  tick: {
    width: 22,
    height: 22,
    borderRadius: 11,
    marginBottom: 6,
  },
  tickPaid: { backgroundColor: colors.ink },
  tickPending: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
  },
  tickLabel: {
    ...typography.eyebrow,
    fontSize: 10,
    color: colors.inkSubtle,
  },
  progressTrack: {
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.ink,
    borderRadius: 2,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: spacing.md,
  },
  paidText: { ...typography.caption, color: colors.inkMuted },
  detailsText: { ...typography.captionStrong, color: colors.ink },
});
