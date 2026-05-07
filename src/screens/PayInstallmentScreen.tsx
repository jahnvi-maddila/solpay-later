import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { PublicKey } from '@solana/web3.js';
import * as Haptics from 'expo-haptics';
import React, { useState } from 'react';
import {
  Alert,
  Linking,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Button } from '@/components/Button';
import { ScreenContainer } from '@/components/ScreenContainer';
import { explorerUrl } from '@/solana/connection';
import { payInstallment } from '@/solana/transactions';
import { usePlans } from '@/store/plansStore';
import { useWallet } from '@/store/walletStore';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';
import {
  formatLongDate,
  formatSol,
  formatUsd,
  shortAddress,
} from '@/utils/format';

export default function PayInstallmentScreen() {
  const route = useRoute<RouteProp<RootStackParamList, 'PayInstallment'>>();
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const plan = usePlans((s) =>
    s.plans.find((p) => p.id === route.params.planId),
  );
  const markPaid = usePlans((s) => s.markInstallmentPaid);
  const publicKey = useWallet((s) => s.publicKey);
  const signAndSend = useWallet((s) => s.signAndSend);
  const balance = useWallet((s) => s.balanceSol);
  const refreshBalance = useWallet((s) => s.refreshBalance);

  const inst = plan?.installments.find(
    (i) => i.id === route.params.installmentId,
  );
  const [submitting, setSubmitting] = useState(false);

  if (!plan || !inst) {
    return (
      <ScreenContainer>
        <Text>Installment not found.</Text>
      </ScreenContainer>
    );
  }

  const onConfirm = async () => {
    if (!publicKey) {
      nav.navigate('Connect', undefined as never);
      return;
    }
    if (balance != null && balance < inst.amountSol) {
      Alert.alert(
        'Not enough SOL',
        `You need ${formatSol(inst.amountSol)} SOL on devnet. Use Profile → "Get devnet SOL" to top up.`,
      );
      return;
    }
    try {
      setSubmitting(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      const sig = await payInstallment({
        signAndSend,
        payerPublicKey: new PublicKey(publicKey),
        amountSol: inst.amountSol,
      });
      await markPaid(plan.id, inst.id, sig);
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      refreshBalance().catch(() => undefined);
      Alert.alert(
        '✓ Payment confirmed',
        `Installment ${inst.index + 1} settled on Solana devnet.`,
        [
          {
            text: 'View on Explorer',
            onPress: () => Linking.openURL(explorerUrl(sig)),
          },
          { text: 'Done', onPress: () => nav.goBack() },
        ],
      );
    } catch (err: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert(
        'Payment failed',
        err?.message ?? 'Could not sign the installment.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenContainer>
      <Text style={styles.eyebrow}>INSTALLMENT {inst.index + 1} / {plan.installments.length}</Text>
      <Text style={styles.h1}>Pay installment</Text>
      <Text style={styles.sub}>{plan.productTitle}</Text>

      <View style={styles.amountCard}>
        <Text style={styles.amountLabel}>YOU WILL SIGN</Text>
        <Text style={styles.amountUsd}>{formatUsd(inst.amountUsd)}</Text>
        <Text style={styles.amountSol}>{formatSol(inst.amountSol)} SOL</Text>
      </View>

      <View style={styles.metaCard}>
        <MetaRow label="Due" value={formatLongDate(inst.dueDate)} />
        <MetaRow
          label="Wallet"
          value={publicKey ? shortAddress(publicKey, 5) : 'Not connected'}
          mono
        />
        <MetaRow
          label="Network"
          value="Solana · Devnet"
          accent
        />
        <MetaRow
          label="Available"
          value={balance != null ? `${formatSol(balance)} SOL` : '—'}
          last
        />
      </View>

      <Button
        title={`Sign & pay ${formatUsd(inst.amountUsd)}`}
        loading={submitting}
        onPress={onConfirm}
        style={{ marginTop: spacing.lg }}
      />
    </ScreenContainer>
  );
}

function MetaRow({
  label,
  value,
  mono,
  accent,
  last,
}: {
  label: string;
  value: string;
  mono?: boolean;
  accent?: boolean;
  last?: boolean;
}) {
  return (
    <View style={[styles.metaRow, last && { borderBottomWidth: 0 }]}>
      <Text style={styles.metaLabel}>{label}</Text>
      <Text
        style={[
          styles.metaValue,
          mono && { fontFamily: 'monospace' },
          accent && { color: colors.solana },
        ]}
      >
        {value}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  eyebrow: {
    ...typography.eyebrow,
    color: colors.accent,
    marginTop: spacing.md,
  },
  h1: { ...typography.h1, color: colors.ink, marginTop: 6 },
  sub: { ...typography.body, color: colors.inkMuted, marginTop: 4 },
  amountCard: {
    backgroundColor: colors.ink,
    borderRadius: radii.xl,
    padding: spacing['2xl'],
    alignItems: 'center',
    marginTop: spacing.xl,
  },
  amountLabel: {
    ...typography.eyebrow,
    color: 'rgba(255,255,255,0.6)',
    fontSize: 10,
  },
  amountUsd: {
    fontSize: 56,
    fontWeight: '800',
    color: colors.inkInverse,
    letterSpacing: -2,
    marginTop: 8,
  },
  amountSol: {
    ...typography.bodyStrong,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 4,
  },
  metaCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginTop: spacing.md,
  },
  metaRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  metaLabel: { ...typography.body, color: colors.inkMuted },
  metaValue: { ...typography.bodyStrong, color: colors.ink },
});
