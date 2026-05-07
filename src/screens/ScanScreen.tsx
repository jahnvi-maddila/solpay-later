import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { CameraView, useCameraPermissions } from 'expo-camera';
import * as Haptics from 'expo-haptics';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useRef, useState } from 'react';
import {
  Alert,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '@/components/Button';
import { ScreenContainer } from '@/components/ScreenContainer';
import { PRODUCTS } from '@/data/products';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';
import { formatUsd } from '@/utils/format';

type ParsedQr = {
  productId?: string;
  amount?: number;
  currency?: string;
  merchant?: string;
  raw: string;
};

function tryParseQr(value: string): ParsedQr {
  try {
    const url = new URL(value);
    const productId = url.searchParams.get('product') ?? undefined;
    const amount = Number(url.searchParams.get('amount') ?? 'NaN');
    const currency = url.searchParams.get('currency') ?? undefined;
    const merchant = url.searchParams.get('merchant') ?? undefined;
    return {
      productId: productId ?? undefined,
      amount: Number.isFinite(amount) ? amount : undefined,
      currency: currency ?? undefined,
      merchant: merchant ?? undefined,
      raw: value,
    };
  } catch {
    return { raw: value };
  }
}

export default function ScanScreen() {
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const lastValue = useRef<string | null>(null);

  if (!permission) {
    return (
      <ScreenContainer>
        <Text style={styles.title}>Loading…</Text>
      </ScreenContainer>
    );
  }

  if (!permission.granted) {
    return (
      <ScreenContainer>
        <Text style={styles.eyebrow}>SCAN TO PAY</Text>
        <Text style={styles.title}>Pay any merchant{'\n'}with Pay-in-4.</Text>
        <Text style={styles.sub}>
          Point your camera at a Solana Pay QR and split the bill into 4
          interest-free installments.
        </Text>
        <Button
          title="Allow camera access"
          onPress={requestPermission}
          style={{ marginTop: spacing.lg }}
        />
        <View style={styles.tipCard}>
          <Text style={styles.tipEyebrow}>TIP</Text>
          <Text style={styles.tipTitle}>No camera? Try the catalog.</Text>
          <Text style={styles.tipText}>
            Browse the catalog and tap any product to start a Pay-in-4 plan.
          </Text>
          <Button
            title="Browse catalog"
            variant="secondary"
            size="md"
            onPress={() => nav.navigate('Tabs', undefined as never)}
            style={{ marginTop: 12 }}
          />
        </View>
      </ScreenContainer>
    );
  }

  const handleScanned = ({ data }: { data: string }) => {
    if (scanned || lastValue.current === data) return;
    lastValue.current = data;
    setScanned(true);
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);

    const parsed = tryParseQr(data);

    if (parsed.productId) {
      const product = PRODUCTS.find((p) => p.id === parsed.productId);
      if (product) {
        nav.replace('Checkout', { productId: product.id });
        return;
      }
    }

    const fallbackProduct = parsed.amount
      ? PRODUCTS.reduce((closest, p) =>
          Math.abs(p.priceUsd - parsed.amount!) <
          Math.abs(closest.priceUsd - parsed.amount!)
            ? p
            : closest,
        )
      : PRODUCTS[0];

    Alert.alert(
      'QR detected',
      `Merchant: ${parsed.merchant ?? 'Unknown'}\nAmount: ${
        parsed.amount ? formatUsd(parsed.amount) : '—'
      }\n\nWe'll start a Pay-in-4 plan with the closest catalog item.`,
      [
        {
          text: 'Cancel',
          style: 'cancel',
          onPress: () => setScanned(false),
        },
        {
          text: 'Continue',
          onPress: () =>
            nav.replace('Checkout', { productId: fallbackProduct.id }),
        },
      ],
    );
  };

  return (
    <View style={styles.cameraRoot}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={{
          barcodeTypes: ['qr', 'pdf417', 'ean13', 'code128'],
        }}
        onBarcodeScanned={scanned ? undefined : handleScanned}
      />
      <LinearGradient
        colors={['rgba(0,0,0,0.55)', 'transparent']}
        style={styles.topGradient}
      />
      <LinearGradient
        colors={['transparent', 'rgba(0,0,0,0.7)']}
        style={styles.bottomGradient}
      />
      <SafeAreaView style={styles.overlay} edges={['top', 'bottom']}>
        <Text style={styles.overlayTitle}>Scan to Pay-in-4</Text>
        <Text style={styles.overlaySub}>
          Point your camera at a merchant's Solana QR code.
        </Text>

        <View style={styles.frame}>
          <View style={[styles.corner, styles.tl]} />
          <View style={[styles.corner, styles.tr]} />
          <View style={[styles.corner, styles.bl]} />
          <View style={[styles.corner, styles.br]} />
        </View>

        <View style={{ flex: 1 }} />

        <Pressable
          onPress={() => nav.goBack()}
          style={styles.closeBtn}
        >
          <Text style={styles.closeText}>Close</Text>
        </Pressable>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  eyebrow: {
    ...typography.eyebrow,
    color: colors.accent,
    marginTop: spacing.md,
    marginBottom: 8,
  },
  title: { ...typography.h1, color: colors.ink, marginTop: 0 },
  sub: { ...typography.body, color: colors.inkMuted, marginTop: 8 },
  tipCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.xl,
    marginTop: spacing.xl,
  },
  tipEyebrow: { ...typography.eyebrow, color: colors.accent, marginBottom: 4 },
  tipTitle: { ...typography.h3, color: colors.ink },
  tipText: { ...typography.caption, color: colors.inkMuted, marginTop: 6 },
  cameraRoot: { flex: 1, backgroundColor: 'black' },
  topGradient: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 160,
  },
  bottomGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 200,
  },
  overlay: {
    flex: 1,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.lg,
  },
  overlayTitle: { ...typography.h1, color: colors.white },
  overlaySub: {
    ...typography.body,
    color: 'rgba(255,255,255,0.85)',
    marginTop: 6,
  },
  frame: {
    alignSelf: 'center',
    marginTop: 60,
    width: 240,
    height: 240,
  },
  corner: {
    position: 'absolute',
    width: 36,
    height: 36,
    borderColor: colors.white,
  },
  tl: { top: 0, left: 0, borderTopWidth: 4, borderLeftWidth: 4 },
  tr: { top: 0, right: 0, borderTopWidth: 4, borderRightWidth: 4 },
  bl: { bottom: 0, left: 0, borderBottomWidth: 4, borderLeftWidth: 4 },
  br: { bottom: 0, right: 0, borderBottomWidth: 4, borderRightWidth: 4 },
  closeBtn: {
    alignSelf: 'center',
    paddingHorizontal: 28,
    paddingVertical: 14,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.4)',
  },
  closeText: { ...typography.bodyStrong, color: colors.white },
});
