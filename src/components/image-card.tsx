import { Image } from 'expo-image';
import { memo } from 'react';
import { Pressable, StyleSheet } from 'react-native';

import type { PixabayImage } from '@/api/pixabay';
import { theme } from '@/constants/theme';
import { getCardHeight } from '@/lib/layout';

type Props = {
  item: PixabayImage;
  columnWidth: number;
  onPress: (item: PixabayImage) => void;
};

export const ImageCard = memo(function ImageCard({ item, columnWidth, onPress }: Props) {
  const height = getCardHeight(item.imageWidth, item.imageHeight, columnWidth);

  return (
    <Pressable
      accessibilityRole="imagebutton"
      accessibilityLabel={item.tags}
      onPress={() => onPress(item)}
      style={styles.wrapper}
    >
      <Image
        style={{ width: '100%', height }}
        source={item.webformatURL}
        placeholder={item.previewURL}
        contentFit="cover"
        transition={150}
        recyclingKey={String(item.id)}
      />
    </Pressable>
  );
});

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    margin: 4,
    backgroundColor: theme.colors.grayBG,
    borderRadius: theme.radius.xl,
    borderCurve: 'continuous',
    overflow: 'hidden',
  },
});
