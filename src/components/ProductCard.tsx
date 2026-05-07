import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { colors, radii, spacing, typography } from '@/theme';
import type { Product } from '@/types';
import { formatSol, formatUsd } from '@/utils/format';

type Props = {
  product: Product;
  onPress: () => void;
  variant?: 'default' | 'wide';
};

export function ProductCard({ product, onPress, variant = 'default' }: Props) {
  const installment = product.priceUsd / 4;
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        variant === 'wide' && styles.wide,
        pressed && { opacity: 0.92, transform: [{ scale: 0.99 }] },
      ]}
    >
      <View
        style={[styles.thumb, { backgroundColor: product.bgColor }]}
      >
        <Text style={styles.emoji}>{product.emoji}</Text>
        <View style={styles.thumbBadge}>
          <Text style={styles.thumbBadgeText}>4×</Text>
        </View>
      </View>
      <View style={styles.body}>
        <Text style={styles.brand} numberOfLines={1}>
          {product.brand.toUpperCase()}
        </Text>
        <Text style={styles.title} numberOfLines={2}>
          {product.title}
        </Text>
        <View style={styles.priceRow}>
          <Text style={styles.price}>{formatUsd(product.priceUsd)}</Text>
          <Text style={styles.priceSol}>{formatSol(product.priceSol)} SOL</Text>
        </View>
        <Text style={styles.installment}>
          or {formatUsd(installment)} × 4
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    width: '48.5%',
    marginBottom: spacing.lg,
  },
  wide: { width: '100%' },
  thumb: {
    aspectRatio: 1,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
    overflow: 'hidden',
  },
  emoji: { fontSize: 64 },
  thumbBadge: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: colors.surface,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: radii.pill,
  },
  thumbBadgeText: {
    ...typography.eyebrow,
    color: colors.ink,
    fontSize: 10,
    letterSpacing: 0.6,
  },
  body: { paddingHorizontal: 2 },
  brand: {
    ...typography.eyebrow,
    color: colors.inkSubtle,
    fontSize: 10,
    marginBottom: 4,
  },
  title: { ...typography.h3, color: colors.ink, marginBottom: 8 },
  priceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'space-between',
  },
  price: { ...typography.bodyStrong, color: colors.ink },
  priceSol: { ...typography.caption, color: colors.solana, fontWeight: '700' },
  installment: { ...typography.caption, color: colors.inkMuted, marginTop: 4 },
});
