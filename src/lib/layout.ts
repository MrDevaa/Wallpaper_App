import { useWindowDimensions } from 'react-native';

/** Number of masonry columns for a given window width. */
export function getColumnCount(width: number): number {
  if (width >= 1024) return 4; // desktop / large tablet
  if (width >= 768) return 3; // tablet
  return 2; // phone
}

/** Height of a grid card, keeping the image's real aspect ratio within sane bounds. */
export function getCardHeight(imageWidth: number, imageHeight: number, columnWidth: number): number {
  if (!imageWidth || !imageHeight) return columnWidth;
  const ratio = imageHeight / imageWidth;
  const clamped = Math.min(Math.max(ratio, 0.6), 1.8);
  return Math.round(columnWidth * clamped);
}

/**
 * Size that fits an image of `imageWidth`×`imageHeight` inside a `maxWidth`×`maxHeight` box.
 */
export function fitImage(
  imageWidth: number,
  imageHeight: number,
  maxWidth: number,
  maxHeight: number,
): { width: number; height: number } {
  if (!imageWidth || !imageHeight) return { width: maxWidth, height: maxWidth };
  const scale = Math.min(maxWidth / imageWidth, maxHeight / imageHeight);
  return { width: Math.round(imageWidth * scale), height: Math.round(imageHeight * scale) };
}

/** Responsive percentage helpers that follow rotation / window resizes. */
export function useResponsive() {
  const { width, height } = useWindowDimensions();
  return {
    width,
    height,
    wp: (percentage: number) => (percentage * width) / 100,
    hp: (percentage: number) => (percentage * height) / 100,
    columns: getColumnCount(width),
  };
}

export const capitalize = (str: string) => str.charAt(0).toUpperCase() + str.slice(1);
