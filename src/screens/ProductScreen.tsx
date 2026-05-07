import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { Button } from '@/components/Button';
import { Pill } from '@/components/Pill';
import { ScreenContainer } from '@/components/ScreenContainer';
import { getProduct } from '@/data/products';
import { colors, radii, spacing, typography } from '@/theme';
import type { RootStackParamList } from '@/types';
import { formatSol, formatUsd } from '@/utils/format';

export default function ProductScreen() {
  const route = useRoute<RouteProp<RootStackParamList, 'ProductDetail'>>();
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const product = getProduct(route.params.productId);

  if (!product) {
    return (
      <ScreenContainer>
        <Text style={styles.title}>Product not found.</Text>
      </ScreenContainer>
    );
  }

  const each = product.priceUsd / 4;
  const eachSol = product.priceSol / 4;

  return (
    <ScreenContainer scroll padded={false}>
      <View
        style={[styles.hero, { backgroundColor: product.bgColor }]}
      >
        <Pressable
          onPress={() => nav.goBack()}
          style={styles.backBtn}
          hitSlop={10}
        >
          <Text style={styles.backArrow}>←</Text>
        </Pressable>
        <Text style={styles.heroEmoji}>{product.emoji}</Text>
        <View style={styles.heroBadgeRow}>
          <Pill tone="ink" label="Solana · Devnet" size="sm" />
          <Pill tone="accent" label="Pay in 4" size="sm" />
        </View>
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.brand}>{product.brand.toUpperCase()}</Text>
        <Text style={styles.title}>{product.title}</Text>

        <View style={styles.priceRow}>
          <View>
            <Text style={styles.priceUsd}>{formatUsd(product.priceUsd)}</Text>
            <Text style={styles.priceSol}>
              ≈ {formatSol(product.priceSol)} SOL
            </Text>
          </View>
          <View style={styles.installmentTag}>
            <Text style={styles.installmentTagAmount}>
              {formatUsd(each)}
            </Text>
            <Text style={styles.installmentTagLabel}>× 4 payments</Text>
          </View>
        </View>

        <View style={styles.divider} />

        <Text style={styles.descTitle}>Description</Text>
        <Text style={styles.description}>{product.description}</Text>

        <View style={styles.scheduleCard}>
          <Text style={styles.scheduleEyebrow}>PAY-IN-4 SCHEDULE</Text>
          <Text style={styles.scheduleTitle}>
            4 interest-free payments · 0% APR
          </Text>

          {[0, 1, 2, 3].map((i) => {
            const due = new Date();
            due.setDate(due.getDate() + i * 14);
            return (
              <View
                key={i}
                style={[
                  styles.scheduleRow,
                  i === 3 && { borderBottomWidth: 0 },
                ]}
              >
                <View
                  style={[
                    styles.scheduleDot,
                    i === 0 && styles.scheduleDotNow,
                  ]}
                >
                  <Text
                    style={[
                      styles.scheduleDotText,
                      i === 0 && { color: colors.inkInverse },
                    ]}
                  >
                    {i + 1}
                  </Text>
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.scheduleRowLabel}>
                    {i === 0
                      ? 'Today'
                      : due.toLocaleDateString(undefined, {
                          weekday: 'short',
                          month: 'short',
                          day: 'numeric',
                        })}
                  </Text>
                  <Text style={styles.scheduleRowSub}>
                    Installment {i + 1} of 4
                  </Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                  <Text style={styles.scheduleAmount}>{formatUsd(each)}</Text>
                  <Text style={styles.scheduleSol}>
                    {formatSol(eachSol)} SOL
                  </Text>
                </View>
              </View>
            );
          })}
        </View>

        <View style={styles.benefits}>
          <Benefit emoji="🔓" text="No credit checks" />
          <Benefit emoji="✨" text="Zero interest" />
          <Benefit emoji="◎" text="On-chain receipts" />
        </View>

        <Button
          title={`Pay-in-4 · ${formatUsd(each)} today`}
          onPress={() =>
            nav.navigate('Checkout', { productId: product.id })
          }
          style={{ marginTop: spacing.lg }}
        />
        <Text style={styles.disclaimer}>
          Sign the first installment with your Solana wallet on devnet.
        </Text>
      </ScrollView>
    </ScreenContainer>
  );
}

function Benefit({ emoji, text }: { emoji: string; text: string }) {
  return (
    <View style={styles.benefit}>
      <Text style={styles.benefitEmoji}>{emoji}</Text>
      <Text style={styles.benefitText}>{text}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  hero: {
    height: 360,
    alignItems: 'center',
    justifyContent: 'center',
    borderBottomLeftRadius: radii['2xl'],
    borderBottomRightRadius: radii['2xl'],
  },
  backBtn: {
    position: 'absolute',
    top: 56,
    left: 20,
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backArrow: { fontSize: 22, fontWeight: '600', color: colors.ink },
  heroEmoji: { fontSize: 160 },
  heroBadgeRow: {
    position: 'absolute',
    bottom: 20,
    flexDirection: 'row',
    gap: 8,
  },
  body: { paddingHorizontal: spacing.xl, paddingTop: spacing.xl },
  brand: {
    ...typography.eyebrow,
    color: colors.inkSubtle,
  },
  title: { ...typography.h1, color: colors.ink, marginTop: 6 },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.lg,
  },
  priceUsd: { ...typography.h2, color: colors.ink },
  priceSol: {
    ...typography.captionStrong,
    color: colors.solana,
    marginTop: 2,
  },
  installmentTag: {
    backgroundColor: colors.ink,
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: radii.pill,
    alignItems: 'center',
  },
  installmentTagAmount: {
    ...typography.bodyStrong,
    color: colors.inkInverse,
  },
  installmentTagLabel: {
    ...typography.eyebrow,
    color: colors.inkInverse,
    fontSize: 9,
    marginTop: 1,
  },
  divider: {
    height: 1,
    backgroundColor: colors.divider,
    marginVertical: spacing.lg,
  },
  descTitle: {
    ...typography.eyebrow,
    color: colors.inkSubtle,
    marginBottom: 8,
  },
  description: {
    ...typography.body,
    color: colors.ink,
    lineHeight: 23,
  },
  scheduleCard: {
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    marginTop: spacing.xl,
  },
  scheduleEyebrow: {
    ...typography.eyebrow,
    color: colors.accent,
  },
  scheduleTitle: {
    ...typography.h3,
    color: colors.ink,
    marginTop: 4,
    marginBottom: spacing.md,
  },
  scheduleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.divider,
  },
  scheduleDot: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.surfaceMuted,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  scheduleDotNow: { backgroundColor: colors.ink },
  scheduleDotText: {
    ...typography.captionStrong,
    color: colors.ink,
    fontSize: 12,
  },
  scheduleRowLabel: { ...typography.bodyStrong, color: colors.ink },
  scheduleRowSub: { ...typography.caption, color: colors.inkMuted, marginTop: 2 },
  scheduleAmount: { ...typography.bodyStrong, color: colors.ink },
  scheduleSol: {
    ...typography.caption,
    color: colors.solana,
    marginTop: 2,
    fontWeight: '700',
  },
  benefits: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.xl,
  },
  benefit: { flex: 1, alignItems: 'center' },
  benefitEmoji: { fontSize: 22, marginBottom: 6 },
  benefitText: {
    ...typography.captionStrong,
    color: colors.ink,
    textAlign: 'center',
    fontSize: 12,
  },
  disclaimer: {
    ...typography.caption,
    color: colors.inkMuted,
    textAlign: 'center',
    marginTop: spacing.md,
  },
});
