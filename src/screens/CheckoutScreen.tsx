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
import { Card } from '@/components/Card';
import { Pill } from '@/components/Pill';
import { ScreenContainer } from '@/components/ScreenContainer';
import { getProduct } from '@/data/products';
import { explorerUrl } from '@/solana/connection';
import { payInstallment } from '@/solana/transactions';
import { usePlans } from '@/store/plansStore';
import { useWallet } from '@/store/walletStore';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';
import { formatSol, formatUsd, shortAddress } from '@/utils/format';

export default function CheckoutScreen() {
  const route = useRoute<RouteProp<RootStackParamList, 'Checkout'>>();
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const product = getProduct(route.params.productId);
  const publicKey = useWallet((s) => s.publicKey);
  const mode = useWallet((s) => s.mode);
  const signAndSend = useWallet((s) => s.signAndSend);
  const refreshBalance = useWallet((s) => s.refreshBalance);
  const balance = useWallet((s) => s.balanceSol);
  const createPlan = usePlans((s) => s.createPlan);

  const [submitting, setSubmitting] = useState(false);

  if (!product) {
    return (
      <ScreenContainer>
        <Text>Product not found.</Text>
      </ScreenContainer>
    );
  }

  const installmentSol = product.priceSol / 4;
  const installmentUsd = product.priceUsd / 4;

  const onConfirm = async () => {
    if (!publicKey) {
      nav.navigate('Connect', { redirectTo: 'Checkout' });
      return;
    }
    if (balance != null && balance < installmentSol) {
      Alert.alert(
        'Not enough SOL on devnet',
        `You need at least ${formatSol(installmentSol)} SOL. Open the Profile tab and tap "Get devnet SOL".`,
      );
      return;
    }

    try {
      setSubmitting(true);
      Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
      const signature = await payInstallment({
        signAndSend,
        payerPublicKey: new PublicKey(publicKey),
        amountSol: installmentSol,
      });
      const plan = await createPlan({
        product,
        walletAddress: publicKey,
        firstSignature: signature,
      });
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      refreshBalance().catch(() => undefined);

      Alert.alert(
        '✓ Order confirmed',
        `Installment 1 of 4 settled on Solana devnet.\n\nTx ${signature.slice(
          0,
          12,
        )}…`,
        [
          {
            text: 'View on Explorer',
            onPress: () => Linking.openURL(explorerUrl(signature)),
          },
          {
            text: 'See plan',
            onPress: () => {
              nav.reset({
                index: 1,
                routes: [
                  { name: 'Tabs' },
                  { name: 'PlanDetail', params: { planId: plan.id } },
                ],
              });
            },
          },
        ],
      );
    } catch (err: any) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);
      Alert.alert(
        'Payment failed',
        err?.message ?? 'Could not sign the first installment.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <ScreenContainer>
      <Text style={styles.eyebrow}>STEP 2 / 2</Text>
      <Text style={styles.h1}>Review & sign</Text>
      <Text style={styles.sub}>
        First payment will be signed and confirmed on Solana devnet.
      </Text>

      <Card style={styles.summary} variant="elevated">
        <View style={styles.row}>
          <View
            style={[styles.thumb, { backgroundColor: product.bgColor }]}
          >
            <Text style={{ fontSize: 38 }}>{product.emoji}</Text>
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.brand}>{product.brand.toUpperCase()}</Text>
            <Text style={styles.title}>{product.title}</Text>
            <Text style={styles.priceUsd}>{formatUsd(product.priceUsd)}</Text>
          </View>
        </View>
      </Card>

      <View style={styles.scheduleCard}>
        <Text style={styles.scheduleEyebrow}>BREAKDOWN</Text>
        <View style={styles.lineRow}>
          <Text style={styles.lineLabel}>Order total</Text>
          <Text style={styles.lineValue}>{formatUsd(product.priceUsd)}</Text>
        </View>
        <View style={styles.lineRow}>
          <Text style={styles.lineLabel}>SOL equivalent</Text>
          <Text style={[styles.lineValue, { color: colors.solana }]}>
            {formatSol(product.priceSol)} SOL
          </Text>
        </View>
        <View style={styles.lineDivider} />
        <View style={[styles.lineRow, { paddingVertical: spacing.md }]}>
          <View>
            <Text style={styles.dueLabel}>DUE NOW</Text>
            <Text style={styles.dueAmount}>{formatUsd(installmentUsd)}</Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            <Text style={styles.dueSol}>
              {formatSol(installmentSol)} SOL
            </Text>
            <Text style={styles.dueSubtext}>1 of 4 installments</Text>
          </View>
        </View>
        <View style={styles.lineDivider} />
        <View style={styles.lineRow}>
          <Text style={styles.lineLabel}>Remaining 3 payments</Text>
          <Text style={styles.lineValue}>over 6 weeks</Text>
        </View>
      </View>

      <View style={styles.walletCard}>
        <View style={{ flex: 1 }}>
          <Text style={styles.walletEyebrow}>PAYING WITH</Text>
          {publicKey ? (
            <>
              <Text style={styles.walletAddr}>
                {shortAddress(publicKey, 6)}
              </Text>
              <Text style={styles.walletSub}>
                {balance != null
                  ? `${formatSol(balance)} SOL on devnet`
                  : 'Tap pay to refresh'}
              </Text>
            </>
          ) : (
            <Text style={styles.walletSub}>No wallet connected.</Text>
          )}
        </View>
        <Pill
          label={mode === 'demo' ? 'Demo' : 'MWA'}
          tone={mode === 'demo' ? 'warning' : 'solana'}
          size="sm"
        />
      </View>

      <Button
        title={
          publicKey
            ? `Sign & pay ${formatUsd(installmentUsd)}`
            : 'Connect wallet to continue'
        }
        loading={submitting}
        onPress={onConfirm}
        style={{ marginTop: spacing.lg }}
      />
      <Text style={styles.disclaimer}>
        Powered by Solana Mobile Wallet Adapter · settles on devnet
      </Text>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  eyebrow: {
    ...typography.eyebrow,
    color: colors.accent,
    marginTop: spacing.md,
  },
  h1: { ...typography.h1, color: colors.ink, marginTop: 6 },
  sub: {
    ...typography.body,
    color: colors.inkMuted,
    marginTop: 6,
    marginBottom: spacing.xl,
  },
  summary: { marginBottom: spacing.md },
  row: { flexDirection: 'row', alignItems: 'center' },
  thumb: {
    width: 64,
    height: 64,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  brand: { ...typography.eyebrow, color: colors.inkSubtle, fontSize: 10 },
  title: { ...typography.h3, color: colors.ink, marginTop: 4 },
  priceUsd: { ...typography.bodyStrong, color: colors.ink, marginTop: 6 },
  scheduleCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  scheduleEyebrow: {
    ...typography.eyebrow,
    color: colors.inkSubtle,
    marginBottom: 6,
  },
  lineRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 8,
  },
  lineLabel: { ...typography.body, color: colors.inkMuted },
  lineValue: { ...typography.bodyStrong, color: colors.ink },
  lineDivider: {
    height: 1,
    backgroundColor: colors.divider,
    marginVertical: 4,
  },
  dueLabel: { ...typography.eyebrow, color: colors.accent, fontSize: 10 },
  dueAmount: {
    ...typography.h1,
    color: colors.ink,
    marginTop: 4,
  },
  dueSol: { ...typography.bodyStrong, color: colors.solana },
  dueSubtext: { ...typography.caption, color: colors.inkMuted, marginTop: 2 },
  walletCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.ink,
    borderRadius: radii.lg,
    padding: spacing.lg,
    marginBottom: spacing.md,
  },
  walletEyebrow: {
    ...typography.eyebrow,
    color: 'rgba(255,255,255,0.6)',
    fontSize: 10,
    marginBottom: 4,
  },
  walletAddr: {
    ...typography.h3,
    color: colors.inkInverse,
    fontFamily: 'monospace',
  },
  walletSub: {
    ...typography.caption,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 2,
  },
  disclaimer: {
    ...typography.caption,
    color: colors.inkMuted,
    textAlign: 'center',
    marginTop: spacing.md,
  },
});
