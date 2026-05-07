export const colors = {
  // Backgrounds
  bg: '#F4EFE6',
  bgAlt: '#EDE6D8',
  surface: '#FFFFFF',
  surfaceMuted: '#FAF6EE',

  // Type
  ink: '#0F0F12',
  inkMuted: '#5A5762',
  inkSubtle: '#9B98A3',
  inkInverse: '#FFFFFF',

  // Accent (primary CTA)
  accent: '#E8533D',
  accentDark: '#C9442F',
  accentSoft: '#FBE2DC',

  // Secondary accent (highlight tags)
  plum: '#3A2546',
  plumSoft: '#EFE6F2',

  // States
  success: '#2F7D4F',
  successSoft: '#E0EFE2',
  warning: '#C68A1B',
  warningSoft: '#FAEFD3',
  danger: '#C53B3B',
  dangerSoft: '#F9E1E1',

  // Crypto (Solana brand)
  solana: '#8C4DFF',
  solanaSoft: '#EDE2FF',

  // Lines
  border: '#E5DDD0',
  borderStrong: '#C9C0AF',
  divider: 'rgba(15,15,18,0.08)',

  // Misc
  black: '#000000',
  white: '#FFFFFF',
  shadow: 'rgba(15,15,18,0.06)',
} as const;

export const radii = {
  none: 0,
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 22,
  '2xl': 28,
  pill: 999,
} as const;

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 28,
  '3xl': 40,
  '4xl': 56,
} as const;

export const typography = {
  display: {
    fontSize: 36,
    fontWeight: '800' as const,
    letterSpacing: -1.2,
    lineHeight: 40,
  },
  h1: {
    fontSize: 28,
    fontWeight: '800' as const,
    letterSpacing: -0.8,
    lineHeight: 32,
  },
  h2: {
    fontSize: 21,
    fontWeight: '700' as const,
    letterSpacing: -0.4,
    lineHeight: 26,
  },
  h3: {
    fontSize: 17,
    fontWeight: '700' as const,
    letterSpacing: -0.2,
    lineHeight: 22,
  },
  body: {
    fontSize: 15,
    fontWeight: '500' as const,
    lineHeight: 22,
  },
  bodyStrong: {
    fontSize: 15,
    fontWeight: '700' as const,
    lineHeight: 22,
  },
  caption: {
    fontSize: 13,
    fontWeight: '500' as const,
    lineHeight: 18,
  },
  captionStrong: {
    fontSize: 13,
    fontWeight: '700' as const,
    lineHeight: 18,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '700' as const,
    letterSpacing: 1.6,
    textTransform: 'uppercase' as const,
  },
  mono: {
    fontSize: 13,
    fontWeight: '600' as const,
    fontFamily: 'monospace',
    letterSpacing: 0.4,
  },
} as const;

export const shadow = {
  card: {
    shadowColor: '#0F0F12',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.06,
    shadowRadius: 22,
    elevation: 4,
  },
  soft: {
    shadowColor: '#0F0F12',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 10,
    elevation: 2,
  },
  pressed: {
    shadowColor: '#0F0F12',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.03,
    shadowRadius: 4,
    elevation: 1,
  },
} as const;

export const motion = {
  fast: 120,
  base: 200,
  slow: 320,
} as const;
