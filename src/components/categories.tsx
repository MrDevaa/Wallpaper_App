import { memo } from 'react';
import { FlatList, Pressable, StyleSheet, Text } from 'react-native';
import Animated, { FadeInRight } from 'react-native-reanimated';

import { CATEGORIES, type Category } from '@/api/pixabay';
import { theme } from '@/constants/theme';
import { capitalize } from '@/lib/layout';

type Props = {
  activeCategory: Category | null;
  onChange: (category: Category | null) => void;
};

export function Categories({ activeCategory, onChange }: Props) {
  return (
    <FlatList
      horizontal
      data={CATEGORIES}
      keyExtractor={(item) => item}
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
      renderItem={({ item, index }) => (
        <CategoryItem
          title={item}
          index={index}
          isActive={activeCategory === item}
          onPress={() => onChange(activeCategory === item ? null : item)}
        />
      )}
    />
  );
}

type ItemProps = {
  title: Category;
  index: number;
  isActive: boolean;
  onPress: () => void;
};

const CategoryItem = memo(function CategoryItem({ title, index, isActive, onPress }: ItemProps) {
  return (
    <Animated.View entering={FadeInRight.delay(Math.min(index, 6) * 120).springify()}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ selected: isActive }}
        onPress={onPress}
        style={[styles.category, isActive && styles.categoryActive]}
      >
        <Text style={[styles.title, isActive && styles.titleActive]}>{capitalize(title)}</Text>
      </Pressable>
    </Animated.View>
  );
});

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    gap: 8,
  },
  category: {
    paddingVertical: 12,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: theme.colors.grayBG,
    backgroundColor: theme.colors.white,
    borderRadius: theme.radius.lg,
    borderCurve: 'continuous',
  },
  categoryActive: {
    backgroundColor: theme.colors.neutral(0.8),
  },
  title: {
    fontSize: 15,
    fontWeight: theme.fontWeights.medium,
    color: theme.colors.neutral(0.8),
  },
  titleActive: {
    color: theme.colors.white,
  },
});
