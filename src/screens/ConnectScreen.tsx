import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React from 'react';
import { Alert, StyleSheet, Text, View } from 'react-native';
import { Button } from '@/components/Button';
import { ScreenContainer } from '@/components/ScreenContainer';
import { useWallet } from '@/store/walletStore';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';

export default function ConnectScreen() {
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const connectMwa = useWallet((s) => s.connectMwa);
  const connectDemo = useWallet((s) => s.connectDemo);
  const connecting = useWallet((s) => s.connecting);
  const error = useWallet((s) => s.error);

  const finish = () => {
    if (nav.canGoBack()) nav.goBack();
    else nav.navigate('Tabs', undefined as never);
  };

  const handleMwa = async () => {
    const ok = await connectMwa();
    if (ok) finish();
    else if (error) Alert.alert('Wallet error', error);
  };

  const handleDemo = async () => {
    Alert.alert(
      'Use a demo wallet?',
      'A new keypair will be generated and stored on this device. Use this for development on devnet — not for real funds.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Create demo wallet',
          onPress: async () => {
            const ok = await connectDemo();
            if (ok) finish();
            else if (error) Alert.alert('Demo wallet error', error);
          },
        },
      ],
    );
  };

  return (
    <ScreenContainer>
      <View style={styles.head}>
        <Text style={styles.eyebrow}>WELCOME</Text>
        <Text style={styles.h1}>
          Connect your{'\n'}Solana wallet.
        </Text>
        <Text style={styles.sub}>
          Every Pay-in-4 installment is signed on your device using the Solana
          Mobile Wallet Adapter.
        </Text>
      </View>

      <View style={styles.bullets}>
        <Bullet
          number="01"
          title="Non-custodial"
          text="Your keys stay in your wallet. We never see them."
        />
        <Bullet
          number="02"
          title="One tap to pay"
          text="Phantom · Solflare · Backpack · Seeker Wallet."
        />
        <Bullet
          number="03"
          title="Devnet for the demo"
          text="No real funds at risk — fund with the in-app faucet."
        />
      </View>

      <Button
        title="Connect Solana wallet"
        onPress={handleMwa}
        loading={connecting}
        style={{ marginTop: spacing.xl }}
      />

      <View style={styles.divider}>
        <View style={styles.dividerLine} />
        <Text style={styles.dividerText}>OR FOR TESTING</Text>
        <View style={styles.dividerLine} />
      </View>

      <Button
        title="Use demo wallet (devnet)"
        variant="secondary"
        onPress={handleDemo}
      />
      <Text style={styles.demoHint}>
        Generates a throw-away keypair on this device. Perfect for trying the
        app in Expo Go before you have a real Solana wallet.
      </Text>

      <Button
        title="Maybe later"
        variant="ghost"
        size="md"
        onPress={() =>
          nav.canGoBack()
            ? nav.goBack()
            : nav.navigate('Tabs', undefined as never)
        }
        style={{ marginTop: spacing.md }}
      />
    </ScreenContainer>
  );
}

function Bullet({
  number,
  title,
  text,
}: {
  number: string;
  title: string;
  text: string;
}) {
  return (
    <View style={styles.bulletRow}>
      <Text style={styles.bulletNumber}>{number}</Text>
      <View style={{ flex: 1 }}>
        <Text style={styles.bulletTitle}>{title}</Text>
        <Text style={styles.bulletText}>{text}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  head: { marginTop: spacing.lg, marginBottom: spacing.xl },
  eyebrow: { ...typography.eyebrow, color: colors.accent, marginBottom: 8 },
  h1: { ...typography.display, color: colors.ink },
  sub: {
    ...typography.body,
    color: colors.inkMuted,
    marginTop: spacing.md,
    lineHeight: 22,
  },
  bullets: { gap: spacing.md, marginTop: spacing.lg },
  bulletRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingTop: spacing.md,
    borderTopWidth: 1,
    borderTopColor: colors.divider,
  },
  bulletNumber: {
    ...typography.eyebrow,
    color: colors.inkSubtle,
    width: 36,
    fontSize: 11,
    marginTop: 2,
  },
  bulletTitle: { ...typography.bodyStrong, color: colors.ink },
  bulletText: {
    ...typography.caption,
    color: colors.inkMuted,
    marginTop: 2,
    lineHeight: 18,
  },
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: spacing.lg,
  },
  dividerLine: { flex: 1, height: 1, backgroundColor: colors.border },
  dividerText: {
    ...typography.eyebrow,
    fontSize: 10,
    color: colors.inkSubtle,
    marginHorizontal: 12,
  },
  demoHint: {
    ...typography.caption,
    color: colors.inkMuted,
    textAlign: 'center',
    marginTop: spacing.sm,
    paddingHorizontal: 12,
    lineHeight: 18,
  },
  border: { borderColor: colors.border },
});
