import type { Product } from '@/types';

export const PRODUCTS: Product[] = [
  {
    id: 'sneaker-01',
    title: 'Cloud Runner Pros',
    brand: 'Nimbus',
    description:
      'Featherweight running shoes with carbon-plate propulsion. Train every day, recover overnight.',
    priceSol: 1.4,
    priceUsd: 220,
    emoji: '👟',
    bgColor: '#FFE2EC',
    category: 'fashion',
  },
  {
    id: 'jacket-01',
    title: 'All-Weather Shell',
    brand: 'Nordhaven',
    description:
      'Waterproof, windproof, breathable. The only outer layer you need from spring through winter.',
    priceSol: 2.0,
    priceUsd: 320,
    emoji: '🧥',
    bgColor: '#E8F0FF',
    category: 'fashion',
  },
  {
    id: 'headphones-01',
    title: 'Hush Pro ANC',
    brand: 'Aurora Audio',
    description:
      'Studio-grade active noise cancellation with 60h battery and lossless wireless.',
    priceSol: 2.5,
    priceUsd: 399,
    emoji: '🎧',
    bgColor: '#F5E8FF',
    category: 'tech',
  },
  {
    id: 'watch-01',
    title: 'Pulse Series 4',
    brand: 'Atlas',
    description:
      'GPS, ECG, body temperature, and a sapphire crystal display that lasts a week per charge.',
    priceSol: 3.1,
    priceUsd: 499,
    emoji: '⌚',
    bgColor: '#FFF1D6',
    category: 'tech',
  },
  {
    id: 'camera-01',
    title: 'Frame X1 Mirrorless',
    brand: 'Lumina',
    description:
      '40MP full-frame sensor, 8K video, in-body stabilization. The creator-grade hybrid camera.',
    priceSol: 9.5,
    priceUsd: 1499,
    emoji: '📷',
    bgColor: '#E0F7F1',
    category: 'tech',
  },
  {
    id: 'chair-01',
    title: 'Ergon Studio Chair',
    brand: 'Frame Lab',
    description:
      'Mesh-back ergonomic chair with adaptive lumbar and 4D arms. Built for 10-hour focus blocks.',
    priceSol: 4.2,
    priceUsd: 649,
    emoji: '🪑',
    bgColor: '#FFE6D9',
    category: 'home',
  },
  {
    id: 'beauty-01',
    title: 'Glow Ritual Set',
    brand: 'Lumière',
    description:
      'A 5-step routine of clean serums, peptide creams and SPF — designed for sensitive skin.',
    priceSol: 0.9,
    priceUsd: 145,
    emoji: '✨',
    bgColor: '#FFE6F2',
    category: 'beauty',
  },
  {
    id: 'travel-01',
    title: 'Tokyo Weekender',
    brand: 'Drift',
    description:
      '4-night stay in Shibuya + bullet-train day trip to Kyoto. Bookable with flexible Pay-in-4.',
    priceSol: 12.0,
    priceUsd: 1899,
    emoji: '🗼',
    bgColor: '#E6F0FF',
    category: 'travel',
  },
];

export const getProduct = (id: string) => PRODUCTS.find((p) => p.id === id);
