import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import * as Clipboard from 'expo-clipboard';
import * as Haptics from 'expo-haptics';
import React, { useState } from 'react';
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
import { explorerAddressUrl } from '@/solana/connection';
import { usePlans } from '@/store/plansStore';
import { useWallet } from '@/store/walletStore';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';
import { formatSol, formatUsd, shortAddress } from '@/utils/format';

export default function ProfileScreen() {
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const publicKey = useWallet((s) => s.publicKey);
  const mode = useWallet((s) => s.mode);
  const balance = useWallet((s) => s.balanceSol);
  const refreshBalance = useWallet((s) => s.refreshBalance);
  const airdrop = useWallet((s) => s.airdrop);
  const airdropping = useWallet((s) => s.airdropping);
  const disconnect = useWallet((s) => s.disconnect);
  const plans = usePlans((s) => s.plans);

  const [copied, setCopied] = useState(false);

  const totalPaidSol = plans.reduce((sum, plan) => {
    return (
      sum +
      plan.installments
        .filter((i) => i.status === 'paid')
        .reduce((a, i) => a + i.amountSol, 0)
    );
  }, 0);

  const totalPaidUsd = plans.reduce((sum, plan) => {
    return (
      sum +
      plan.installments
        .filter((i) => i.status === 'paid')
        .reduce((a, i) => a + i.amountUsd, 0)
    );
  }, 0);

  const upcomingUsd = plans.reduce((sum, plan) => {
    return (
      sum +
      plan.installments
        .filter((i) => i.status !== 'paid')
        .reduce((a, i) => a + i.amountUsd, 0)
    );
  }, 0);

  const copyAddress = async () => {
    if (!publicKey) return;
    await Clipboard.setStringAsync(publicKey);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const openWebFaucet = async () => {
    if (publicKey) await Clipboard.setStringAsync(publicKey);
    await Linking.openURL('https://faucet.solana.com/');
    if (publicKey) {
      Alert.alert(
        'Address copied',
        'Your wallet address is in your clipboard. Paste it into the faucet and request 1 SOL on devnet.',
      );
    }
  };

  const handleAirdrop = async () => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    const sig = await airdrop(1);
    if (sig) {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      Alert.alert(
        '✓ Devnet SOL received',
        'Your wallet was funded by the devnet faucet. You can now check out a Pay-in-4 plan.',
      );
    } else {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning);
      Alert.alert(
        'Faucet rate-limited',
        'The built-in devnet faucet is throttled right now. Open the web faucet — your address is already copied to your clipboard.',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open web faucet', onPress: openWebFaucet },
        ],
      );
    }
  };

  if (!publicKey) {
    return (
      <ScreenContainer>
        <View style={styles.head}>
          <Text style={styles.eyebrow}>YOUR ACCOUNT</Text>
          <Text style={styles.h1}>Profile</Text>
          <Text style={styles.sub}>
            Connect a Solana wallet to start using SolPay Later.
          </Text>
        </View>
        <Button
          title="Connect wallet"
          onPress={() => nav.navigate('Connect', undefined as never)}
          style={{ marginTop: spacing.lg }}
        />
      </ScreenContainer>
    );
  }

  return (
    <ScreenContainer>
      <View style={styles.head}>
        <Text style={styles.eyebrow}>YOUR ACCOUNT</Text>
        <Text style={styles.h1}>Profile</Text>
      </View>

      {/* Wallet card */}
      <View style={styles.walletCard}>
        <View style={styles.walletTopRow}>
          <Pill
            tone={mode === 'demo' ? 'warning' : 'solana'}
            label={mode === 'demo' ? 'Demo wallet' : 'Mobile wallet'}
            size="sm"
          />
          <Text style={styles.walletNetwork}>SOLANA · DEVNET</Text>
        </View>

        <Text style={styles.walletBalance}>
          {balance != null ? formatSol(balance) : '—'}
          <Text style={styles.walletBalanceUnit}> SOL</Text>
        </Text>
        <Text style={styles.walletBalanceUsd}>
          ≈ {formatUsd((balance ?? 0) * 160)}
        </Text>

        <Pressable onPress={copyAddress} style={styles.addressRow}>
          <Text style={styles.addressLabel}>WALLET ADDRESS</Text>
          <View style={styles.addressBox}>
            <Text style={styles.address}>
              {shortAddress(publicKey, 8)}
            </Text>
            <Text style={styles.copyText}>
              {copied ? '✓ Copied' : 'Tap to copy'}
            </Text>
          </View>
        </Pressable>

        <View style={styles.walletActions}>
          <Pressable
            onPress={() => refreshBalance()}
            style={[styles.walletAction, { flex: 1, marginRight: 8 }]}
          >
            <Text style={styles.walletActionText}>↻  Refresh</Text>
          </Pressable>
          <Pressable
            onPress={() => Linking.openURL(explorerAddressUrl(publicKey))}
            style={[styles.walletAction, { flex: 1 }]}
          >
            <Text style={styles.walletActionText}>↗  Explorer</Text>
          </Pressable>
        </View>
      </View>

      {/* Stats */}
      <View style={styles.statsRow}>
        <View style={styles.stat}>
          <Text style={styles.statValue}>{plans.length}</Text>
          <Text style={styles.statLabel}>Plans</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={styles.statValue}>{formatUsd(totalPaidUsd)}</Text>
          <Text style={styles.statLabel}>Paid</Text>
        </View>
        <View style={styles.statDivider} />
        <View style={styles.stat}>
          <Text style={styles.statValue}>{formatUsd(upcomingUsd)}</Text>
          <Text style={styles.statLabel}>Upcoming</Text>
        </View>
      </View>

      {/* Faucet card */}
      <View style={styles.faucetCard}>
        <View style={styles.faucetHead}>
          <View>
            <Text style={styles.faucetEyebrow}>NEED TEST FUNDS?</Text>
            <Text style={styles.faucetTitle}>Get devnet SOL</Text>
          </View>
          <View style={styles.faucetEmoji}>
            <Text style={{ fontSize: 24 }}>💧</Text>
          </View>
        </View>
        <Text style={styles.faucetSub}>
          We'll airdrop 1 SOL to your wallet. If the on-chain faucet is
          rate-limited, we'll open the web faucet with your address copied.
        </Text>

        <Button
          title="Get devnet SOL"
          loading={airdropping}
          onPress={handleAirdrop}
          variant="dark"
          style={{ marginTop: spacing.md }}
        />

        <Pressable onPress={openWebFaucet} style={styles.altLink}>
          <Text style={styles.altLinkText}>
            Or open faucet.solana.com →
          </Text>
        </Pressable>
      </View>

      {/* Disconnect */}
      <Pressable
        onPress={async () => {
          Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          await disconnect();
        }}
        style={({ pressed }) => [
          styles.disconnect,
          pressed && { opacity: 0.6 },
        ]}
      >
        <Text style={styles.disconnectText}>Disconnect wallet</Text>
      </Pressable>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  head: { marginTop: spacing.md, marginBottom: spacing.xl },
  eyebrow: { ...typography.eyebrow, color: colors.accent, marginBottom: 6 },
  h1: { ...typography.display, color: colors.ink },
  sub: { ...typography.body, color: colors.inkMuted, marginTop: 6 },

  walletCard: {
    backgroundColor: colors.ink,
    borderRadius: radii.xl,
    padding: spacing.xl,
    marginBottom: spacing.md,
  },
  walletTopRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.lg,
  },
  walletNetwork: {
    ...typography.eyebrow,
    color: 'rgba(255,255,255,0.5)',
    fontSize: 9,
  },
  walletBalance: {
    fontSize: 56,
    fontWeight: '800',
    color: colors.inkInverse,
    letterSpacing: -2,
  },
  walletBalanceUnit: {
    fontSize: 22,
    fontWeight: '600',
    color: 'rgba(255,255,255,0.6)',
  },
  walletBalanceUsd: {
    ...typography.captionStrong,
    color: 'rgba(255,255,255,0.7)',
    marginTop: 4,
  },
  addressRow: { marginTop: spacing.lg },
  addressLabel: {
    ...typography.eyebrow,
    color: 'rgba(255,255,255,0.5)',
    fontSize: 9,
    marginBottom: 6,
  },
  addressBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: radii.md,
    padding: 12,
  },
  address: {
    ...typography.bodyStrong,
    color: colors.inkInverse,
    fontFamily: 'monospace',
  },
  copyText: {
    ...typography.captionStrong,
    color: 'rgba(255,255,255,0.85)',
  },
  walletActions: {
    flexDirection: 'row',
    marginTop: spacing.md,
  },
  walletAction: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    paddingVertical: 12,
    borderRadius: radii.md,
    alignItems: 'center',
  },
  walletActionText: {
    ...typography.captionStrong,
    color: colors.inkInverse,
  },

  statsRow: {
    flexDirection: 'row',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: spacing.md,
    marginBottom: spacing.md,
  },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { ...typography.h3, color: colors.ink },
  statLabel: {
    ...typography.eyebrow,
    fontSize: 10,
    color: colors.inkSubtle,
    marginTop: 4,
  },
  statDivider: { width: 1, backgroundColor: colors.divider, marginVertical: 4 },

  faucetCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    marginBottom: spacing.md,
  },
  faucetHead: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: spacing.sm,
  },
  faucetEyebrow: { ...typography.eyebrow, color: colors.accent },
  faucetTitle: { ...typography.h2, color: colors.ink, marginTop: 4 },
  faucetEmoji: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    backgroundColor: colors.accentSoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  faucetSub: {
    ...typography.caption,
    color: colors.inkMuted,
    lineHeight: 19,
    marginTop: 6,
  },
  altLink: { alignSelf: 'center', marginTop: spacing.md, padding: 8 },
  altLinkText: {
    ...typography.captionStrong,
    color: colors.ink,
    textDecorationLine: 'underline',
  },

  disconnect: {
    alignSelf: 'center',
    marginTop: spacing.xl,
    padding: spacing.md,
  },
  disconnectText: { ...typography.captionStrong, color: colors.danger },
});
