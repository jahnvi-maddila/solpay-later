import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { PlanCard } from '@/components/PlanCard';
import { ScreenContainer } from '@/components/ScreenContainer';
import { SectionHeader } from '@/components/SectionHeader';
import { usePlans } from '@/store/plansStore';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';
import { formatUsd } from '@/utils/format';

export default function PlansScreen() {
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const plans = usePlans((s) => s.plans);

  const stats = useMemo(() => {
    let active = 0;
    let upcomingUsd = 0;
    let paidUsd = 0;
    plans.forEach((plan) => {
      const remaining = plan.installments.filter((i) => i.status !== 'paid');
      if (remaining.length > 0) active += 1;
      remaining.forEach((i) => (upcomingUsd += i.amountUsd));
      plan.installments
        .filter((i) => i.status === 'paid')
        .forEach((i) => (paidUsd += i.amountUsd));
    });
    return { active, upcomingUsd, paidUsd };
  }, [plans]);

  return (
    <ScreenContainer>
      <View style={styles.head}>
        <Text style={styles.eyebrow}>YOUR ACCOUNT</Text>
        <Text style={styles.h1}>Plans</Text>
        <Text style={styles.sub}>
          Every installment settles on Solana devnet.
        </Text>
      </View>

      <View style={styles.statsRow}>
        <Stat label="Active" value={`${stats.active}`} />
        <View style={styles.statsDivider} />
        <Stat label="Upcoming" value={formatUsd(stats.upcomingUsd)} />
        <View style={styles.statsDivider} />
        <Stat label="Paid" value={formatUsd(stats.paidUsd)} />
      </View>

      {plans.length === 0 ? (
        <View style={styles.empty}>
          <View style={styles.emptyIcon}>
            <Text style={{ fontSize: 36 }}>🛍️</Text>
          </View>
          <Text style={styles.emptyTitle}>No plans yet</Text>
          <Text style={styles.emptyText}>
            Browse the catalog and split any purchase into 4 SOL payments.
          </Text>
          <Button
            title="Find something to buy"
            onPress={() => nav.navigate('Tabs', undefined as never)}
            style={{ marginTop: spacing.lg }}
          />
        </View>
      ) : (
        <>
          <SectionHeader
            eyebrow="ACTIVE"
            title={`${plans.length} plan${plans.length === 1 ? '' : 's'}`}
          />
          {plans.map((plan) => (
            <PlanCard
              key={plan.id}
              plan={plan}
              onPress={() =>
                nav.navigate('PlanDetail', { planId: plan.id })
              }
            />
          ))}
        </>
      )}
    </ScreenContainer>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  head: { marginTop: spacing.md, marginBottom: spacing.xl },
  eyebrow: { ...typography.eyebrow, color: colors.accent, marginBottom: 6 },
  h1: { ...typography.display, color: colors.ink },
  sub: { ...typography.body, color: colors.inkMuted, marginTop: 4 },
  statsRow: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.md,
    marginBottom: spacing.xl,
  },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { ...typography.h3, color: colors.ink },
  statLabel: {
    ...typography.eyebrow,
    fontSize: 10,
    color: colors.inkSubtle,
    marginTop: 4,
  },
  statsDivider: {
    width: 1,
    backgroundColor: colors.divider,
    marginVertical: 4,
  },
  empty: { alignItems: 'center', paddingVertical: 30 },
  emptyIcon: {
    width: 72,
    height: 72,
    borderRadius: 36,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: spacing.md,
  },
  emptyTitle: { ...typography.h2, color: colors.ink },
  emptyText: {
    ...typography.body,
    color: colors.inkMuted,
    textAlign: 'center',
    marginTop: 6,
    paddingHorizontal: 20,
  },
});
