export const colors = {
  // Primary palette — deep forest green
  primary:       '#1D9E75',
  primaryLight:  '#5DCAA5',
  primaryFaded:  '#EAF3DE',
  primaryBorder: '#C0DD97',

  // Accent — soft violet
  accent:        '#534AB7',
  accentLight:   '#EEEDFE',
  accentBorder:  '#AFA9EC',

  // Semantic
  warning:       '#854F0B',
  warningLight:  '#FAEEDA',
  warningBorder: '#FAC775',
  danger:        '#712B13',
  dangerLight:   '#FAECE7',
  blue:          '#185FA5',
  blueLight:     '#E6F1FB',

  // Neutrals
  bg:            '#FFFFFF',
  bgSecondary:   '#F5F5F3',
  bgTertiary:    '#EDEDEB',
  border:        '#E2E2DE',
  borderStrong:  '#C8C8C4',

  textPrimary:   '#1A1A18',
  textSecondary: '#6B6B67',
  textMuted:     '#9C9C98',

  white: '#FFFFFF',
  black: '#0A0A08',
};

export const typography = {
  // Display — bold numbers and headlines
  displayXL: { fontSize: 36, fontWeight: '700', letterSpacing: -1.2 },
  displayL:  { fontSize: 28, fontWeight: '700', letterSpacing: -0.8 },
  displayM:  { fontSize: 22, fontWeight: '600', letterSpacing: -0.5 },

  // Headings
  h1: { fontSize: 20, fontWeight: '600', letterSpacing: -0.3 },
  h2: { fontSize: 17, fontWeight: '600', letterSpacing: -0.2 },
  h3: { fontSize: 15, fontWeight: '500', letterSpacing: -0.1 },

  // Body
  bodyL:  { fontSize: 16, fontWeight: '400', lineHeight: 24 },
  body:   { fontSize: 14, fontWeight: '400', lineHeight: 21 },
  bodyS:  { fontSize: 13, fontWeight: '400', lineHeight: 19 },

  // Labels & captions
  label:   { fontSize: 12, fontWeight: '500', letterSpacing: 0.3 },
  caption: { fontSize: 11, fontWeight: '400', letterSpacing: 0.2 },
  micro:   { fontSize: 10, fontWeight: '500', letterSpacing: 0.4, textTransform: 'uppercase' as const },
};

export const spacing = {
  xs:   4,
  sm:   8,
  md:   12,
  lg:   16,
  xl:   20,
  xxl:  24,
  xxxl: 32,
  huge: 48,
};

export const radius = {
  sm:   6,
  md:   10,
  lg:   14,
  xl:   20,
  full: 999,
};

export const shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 3,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 8,
  },
};
