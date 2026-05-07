import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React from 'react';
import {
  Alert,
  Linking,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Button } from '@/components/Button';
import { Pill } from '@/components/Pill';
import { ScreenContainer } from '@/components/ScreenContainer';
import { explorerUrl } from '@/solana/connection';
import { usePlans } from '@/store/plansStore';
import { colors, radii, spacing, typography } from '@/theme';
import type { Installment, RootStackParamList } from '@/types';
import { formatLongDate, formatSol, formatUsd } from '@/utils/format';

export default function PlanDetailScreen() {
  const route = useRoute<RouteProp<RootStackParamList, 'PlanDetail'>>();
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const plan = usePlans((s) =>
    s.plans.find((p) => p.id === route.params.planId),
  );
  const removePlan = usePlans((s) => s.removePlan);

  if (!plan) {
    return (
      <ScreenContainer>
        <Text>Plan not found.</Text>
      </ScreenContainer>
    );
  }

  const paid = plan.installments.filter((i) => i.status === 'paid').length;
  const remaining =
    plan.totalUsd * (1 - paid / plan.installments.length);
  const next = plan.installments.find((i) => i.status !== 'paid');

  return (
    <ScreenContainer>
      <View
        style={[styles.hero, { backgroundColor: plan.productBgColor }]}
      >
        <Text style={styles.heroEmoji}>{plan.productEmoji}</Text>
      </View>

      <Text style={styles.brand}>{plan.productBrand.toUpperCase()}</Text>
      <Text style={styles.title}>{plan.productTitle}</Text>

      <View style={styles.summaryRow}>
        <View style={styles.summaryCol}>
          <Text style={styles.summaryLabel}>REMAINING</Text>
          <Text style={styles.summaryValue}>{formatUsd(remaining)}</Text>
        </View>
        <View style={styles.colDivider} />
        <View style={styles.summaryCol}>
          <Text style={styles.summaryLabel}>TOTAL</Text>
          <Text style={styles.summaryValue}>{formatUsd(plan.totalUsd)}</Text>
        </View>
        <View style={styles.colDivider} />
        <View style={styles.summaryCol}>
          <Text style={styles.summaryLabel}>PROGRESS</Text>
          <Text style={styles.summaryValue}>
            {paid}/{plan.installments.length}
          </Text>
        </View>
      </View>

      <View style={styles.progressTrack}>
        <View
          style={[
            styles.progressFill,
            { width: `${(paid / plan.installments.length) * 100}%` },
          ]}
        />
      </View>

      <Text style={styles.scheduleEyebrow}>SCHEDULE</Text>

      <View style={styles.timeline}>
        {plan.installments.map((inst, i) => (
          <InstallmentRow
            key={inst.id}
            inst={inst}
            isLast={i === plan.installments.length - 1}
            onView={() =>
              inst.signature
                ? Linking.openURL(explorerUrl(inst.signature))
                : undefined
            }
          />
        ))}
      </View>

      {next ? (
        <Button
          title={`Pay ${formatUsd(next.amountUsd)} now`}
          onPress={() =>
            nav.navigate('PayInstallment', {
              planId: plan.id,
              installmentId: next.id,
            })
          }
          style={{ marginTop: spacing.xl }}
        />
      ) : (
        <View style={styles.completed}>
          <Text style={styles.completedTitle}>✓ Plan complete</Text>
          <Text style={styles.completedSub}>
            All 4 installments settled on Solana devnet.
          </Text>
        </View>
      )}

      <Pressable
        onPress={() =>
          Alert.alert(
            'Delete plan?',
            'This only removes the local record. On-chain transactions remain on Solana.',
            [
              { text: 'Cancel', style: 'cancel' },
              {
                text: 'Delete',
                style: 'destructive',
                onPress: async () => {
                  await removePlan(plan.id);
                  nav.goBack();
                },
              },
            ],
          )
        }
        style={({ pressed }) => [
          styles.deleteBtn,
          pressed && { opacity: 0.6 },
        ]}
      >
        <Text style={styles.deleteText}>Remove plan</Text>
      </Pressable>
    </ScreenContainer>
  );
}

function InstallmentRow({
  inst,
  isLast,
  onView,
}: {
  inst: Installment;
  isLast: boolean;
  onView: () => void;
}) {
  const tone =
    inst.status === 'paid'
      ? 'success'
      : inst.status === 'overdue'
        ? 'danger'
        : 'accent';
  const label =
    inst.status === 'paid'
      ? 'Paid'
      : inst.status === 'overdue'
        ? 'Overdue'
        : 'Upcoming';

  return (
    <View style={styles.timelineRow}>
      <View style={styles.timelineLeft}>
        <View
          style={[
            styles.timelineDot,
            inst.status === 'paid' && styles.timelineDotPaid,
          ]}
        >
          <Text
            style={[
              styles.timelineDotText,
              inst.status === 'paid' && { color: colors.inkInverse },
            ]}
          >
            {inst.index + 1}
          </Text>
        </View>
        {!isLast ? <View style={styles.timelineLine} /> : null}
      </View>

      <Pressable
        onPress={inst.status === 'paid' ? onView : undefined}
        style={({ pressed }) => [
          styles.timelineCard,
          pressed && inst.status === 'paid' && { opacity: 0.85 },
        ]}
      >
        <View style={styles.timelineCardRow}>
          <View style={{ flex: 1 }}>
            <Text style={styles.timelineAmount}>
              {formatUsd(inst.amountUsd)}
            </Text>
            <Text style={styles.timelineSub}>
              {inst.status === 'paid' && inst.paidAt
                ? `Paid · ${formatLongDate(inst.paidAt)}`
                : `Due · ${formatLongDate(inst.dueDate)}`}
            </Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Pill label={label} tone={tone} size="sm" />
            <Text style={styles.timelineSol}>
              {formatSol(inst.amountSol)} SOL
            </Text>
          </View>
        </View>
        {inst.status === 'paid' && inst.signature ? (
          <Text style={styles.viewExplorer}>View on Explorer →</Text>
        ) : null}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    height: 220,
    borderRadius: radii.xl,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.md,
  },
  heroEmoji: { fontSize: 110 },
  brand: {
    ...typography.eyebrow,
    color: colors.inkSubtle,
    marginTop: spacing.xl,
  },
  title: { ...typography.h1, color: colors.ink, marginTop: 4 },
  summaryRow: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginTop: spacing.lg,
  },
  summaryCol: { flex: 1 },
  summaryLabel: {
    ...typography.eyebrow,
    color: colors.inkSubtle,
    fontSize: 9,
  },
  summaryValue: { ...typography.h3, color: colors.ink, marginTop: 4 },
  colDivider: { width: 1, backgroundColor: colors.divider, marginVertical: 4 },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: colors.border,
    marginTop: spacing.md,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: colors.ink,
    borderRadius: 3,
  },
  scheduleEyebrow: {
    ...typography.eyebrow,
    color: colors.accent,
    marginTop: spacing.xl,
    marginBottom: spacing.md,
  },
  timeline: {},
  timelineRow: { flexDirection: 'row' },
  timelineLeft: { width: 36, alignItems: 'center' },
  timelineDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.borderStrong,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  timelineDotPaid: { backgroundColor: colors.ink, borderColor: colors.ink },
  timelineDotText: {
    ...typography.captionStrong,
    fontSize: 12,
    color: colors.ink,
  },
  timelineLine: {
    width: 1.5,
    flex: 1,
    backgroundColor: colors.border,
    marginTop: 4,
  },
  timelineCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderRadius: radii.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginLeft: spacing.md,
    marginBottom: spacing.md,
  },
  timelineCardRow: { flexDirection: 'row', alignItems: 'center' },
  timelineAmount: { ...typography.bodyStrong, color: colors.ink },
  timelineSub: { ...typography.caption, color: colors.inkMuted, marginTop: 2 },
  timelineSol: {
    ...typography.caption,
    color: colors.solana,
    marginTop: 6,
    fontWeight: '700',
  },
  viewExplorer: {
    ...typography.captionStrong,
    color: colors.ink,
    marginTop: spacing.sm,
    textDecorationLine: 'underline',
  },
  completed: {
    backgroundColor: colors.successSoft,
    borderRadius: radii.lg,
    padding: spacing.xl,
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  completedTitle: { ...typography.h2, color: colors.success },
  completedSub: {
    ...typography.caption,
    color: colors.inkMuted,
    marginTop: 6,
    textAlign: 'center',
  },
  deleteBtn: {
    alignSelf: 'center',
    marginTop: spacing.lg,
    padding: spacing.md,
  },
  deleteText: { ...typography.captionStrong, color: colors.danger },
});
