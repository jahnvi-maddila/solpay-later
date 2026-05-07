import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import React, { useMemo, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ProductCard } from '@/components/ProductCard';
import { ScreenContainer } from '@/components/ScreenContainer';
import { SectionHeader } from '@/components/SectionHeader';
import { PRODUCTS } from '@/data/products';
import { useWallet } from '@/store/walletStore';
import { colors, radii, spacing, typography } from '@/theme';
import type { Product, RootStackParamList } from '@/types';
import { formatSol, shortAddress } from '@/utils/format';

const CATEGORIES: {
  id: Product['category'] | 'all';
  label: string;
}[] = [
  { id: 'all', label: 'All' },
  { id: 'fashion', label: 'Fashion' },
  { id: 'tech', label: 'Tech' },
  { id: 'home', label: 'Home' },
  { id: 'beauty', label: 'Beauty' },
  { id: 'travel', label: 'Travel' },
];

export default function HomeScreen() {
  const nav = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const publicKey = useWallet((s) => s.publicKey);
  const balance = useWallet((s) => s.balanceSol);
  const mode = useWallet((s) => s.mode);
  const [category, setCategory] = useState<Product['category'] | 'all'>('all');

  const filtered = useMemo(
    () =>
      category === 'all'
        ? PRODUCTS
        : PRODUCTS.filter((p) => p.category === category),
    [category],
  );

  const featured = PRODUCTS[2];

  return (
    <ScreenContainer>
      <View style={styles.topBar}>
        <View>
          <Text style={styles.brand}>SolPay Later</Text>
          <Text style={styles.brandSub}>Devnet · Pay-in-4</Text>
        </View>
        <Pressable
          onPress={() => {
            if (publicKey) {
              nav.navigate('Tabs', undefined as never);
            } else {
              nav.navigate('Connect', undefined as never);
            }
          }}
          style={styles.walletChip}
        >
          <View
            style={[
              styles.walletDot,
              { backgroundColor: publicKey ? colors.success : colors.accent },
            ]}
          />
          <Text style={styles.walletChipText}>
            {publicKey
              ? `${shortAddress(publicKey, 4)} · ${
                  balance != null ? `${formatSol(balance)} ◎` : '—'
                }`
              : 'Connect wallet'}
          </Text>
        </Pressable>
      </View>

      <View style={styles.hero}>
        <Text style={styles.heroEyebrow}>BUY NOW · PAY ON-CHAIN</Text>
        <Text style={styles.heroTitle}>
          Split your next purchase{'\n'}into 4 SOL payments.
        </Text>
        <Text style={styles.heroSub}>
          Zero interest. Zero fees. Every installment is a verified Solana
          transaction.
        </Text>
      </View>

      <Pressable
        onPress={() =>
          nav.navigate('ProductDetail', { productId: featured.id })
        }
        style={({ pressed }) => [
          styles.featuredCard,
          { backgroundColor: featured.bgColor },
          pressed && { opacity: 0.96 },
        ]}
      >
        <View style={styles.featuredContent}>
          <Text style={styles.featuredEyebrow}>FEATURED · DROP {'01'}</Text>
          <Text style={styles.featuredTitle}>{featured.title}</Text>
          <Text style={styles.featuredBrand}>by {featured.brand}</Text>
          <View style={styles.featuredRow}>
            <Text style={styles.featuredPrice}>4× ${(featured.priceUsd / 4).toFixed(0)}</Text>
            <Text style={styles.featuredArrow}>→</Text>
          </View>
        </View>
        <View style={styles.featuredEmojiWrap}>
          <Text style={styles.featuredEmoji}>{featured.emoji}</Text>
        </View>
      </Pressable>

      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.catRow}
      >
        {CATEGORIES.map((c) => {
          const active = category === c.id;
          return (
            <Pressable
              key={c.id}
              onPress={() => setCategory(c.id)}
              style={[styles.cat, active && styles.catActive]}
            >
              <Text
                style={[styles.catLabel, active && styles.catLabelActive]}
              >
                {c.label}
              </Text>
            </Pressable>
          );
        })}
      </ScrollView>

      <SectionHeader
        eyebrow="DISCOVER"
        title="Trending now"
        subtitle={`${filtered.length} items shoppable on-chain`}
      />

      <View style={styles.grid}>
        {filtered.map((p) => (
          <ProductCard
            key={p.id}
            product={p}
            onPress={() =>
              nav.navigate('ProductDetail', { productId: p.id })
            }
          />
        ))}
      </View>

      {mode === 'demo' ? (
        <View style={styles.demoBanner}>
          <Text style={styles.demoBannerText}>
            You're using a demo wallet. Real on-chain payments still happen on
            devnet.
          </Text>
        </View>
      ) : null}
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
    marginBottom: spacing.xl,
  },
  brand: { ...typography.h3, color: colors.ink, letterSpacing: -0.4 },
  brandSub: { ...typography.eyebrow, color: colors.inkSubtle, fontSize: 9 },
  walletChip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: radii.pill,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  walletDot: { width: 8, height: 8, borderRadius: 4, marginRight: 8 },
  walletChipText: { ...typography.captionStrong, color: colors.ink, fontSize: 12 },
  hero: { marginBottom: spacing.xl },
  heroEyebrow: {
    ...typography.eyebrow,
    color: colors.accent,
    marginBottom: 10,
  },
  heroTitle: {
    ...typography.display,
    color: colors.ink,
    marginBottom: 10,
  },
  heroSub: {
    ...typography.body,
    color: colors.inkMuted,
  },
  featuredCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.lg,
    borderRadius: radii.xl,
    marginBottom: spacing.xl,
    overflow: 'hidden',
    height: 168,
  },
  featuredContent: { flex: 1, paddingRight: spacing.md },
  featuredEyebrow: {
    ...typography.eyebrow,
    color: colors.ink,
    fontSize: 10,
    marginBottom: 8,
  },
  featuredTitle: {
    ...typography.h2,
    color: colors.ink,
  },
  featuredBrand: {
    ...typography.caption,
    color: colors.inkMuted,
    marginTop: 2,
    marginBottom: 14,
  },
  featuredRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  featuredPrice: {
    ...typography.bodyStrong,
    color: colors.ink,
    flex: 1,
  },
  featuredArrow: {
    ...typography.h2,
    color: colors.ink,
  },
  featuredEmojiWrap: {
    width: 120,
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
  },
  featuredEmoji: { fontSize: 90 },
  catRow: {
    paddingVertical: spacing.sm,
    paddingRight: spacing.xl,
    marginBottom: spacing.md,
  },
  cat: {
    paddingHorizontal: 16,
    paddingVertical: 9,
    borderRadius: radii.pill,
    backgroundColor: 'transparent',
    marginRight: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  catActive: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  catLabel: { ...typography.captionStrong, color: colors.ink, fontSize: 13 },
  catLabelActive: { color: colors.inkInverse },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  demoBanner: {
    backgroundColor: colors.warningSoft,
    padding: spacing.md,
    borderRadius: radii.md,
    marginTop: spacing.md,
  },
  demoBannerText: {
    ...typography.caption,
    color: colors.warning,
    textAlign: 'center',
    fontWeight: '600',
  },
});
