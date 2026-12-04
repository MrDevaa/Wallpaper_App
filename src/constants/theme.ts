export const theme = {
  colors: {
    white: '#ffffff',
    grayBG: '#e5e5e5',
    danger: '#d9534f',
    /** Near-black at the given opacity (0 – 1). */
    neutral: (opacity: number) => `rgba(10, 10, 10, ${opacity})`,
  },
  fontWeights: {
    medium: '500',
    semibold: '600',
    bold: '700',
  },
  radius: {
    xs: 10,
    sm: 12,
    md: 14,
    lg: 16,
    xl: 18,
  },
} as const;

/** Hex swatches used to preview Pixabay's `colors` filter values. */
export const swatches: Record<string, string> = {
  red: '#e53935',
  orange: '#fb8c00',
  yellow: '#fdd835',
  green: '#43a047',
  turquoise: '#26c6da',
  blue: '#1e88e5',
  lilac: '#b39ddb',
  pink: '#ec407a',
  gray: '#9e9e9e',
  black: '#212121',
  brown: '#6d4c41',
  white: '#ffffff',
};
