import { Ionicons } from '@expo/vector-icons';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { Filters } from '@/api/pixabay';
import { swatches, theme } from '@/constants/theme';
import { capitalize } from '@/lib/layout';

type Props = {
  filters: Filters;
  onRemove: (key: keyof Filters) => void;
};

export function ActiveFilters({ filters, onRemove }: Props) {
  const entries = Object.entries(filters).filter(([, v]) => v) as [keyof Filters, string][];
  if (entries.length === 0) return null;

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.container}
    >
      {entries.map(([key, value]) => (
        <View key={key} style={styles.item}>
          {key === 'colors' ? (
            <View style={[styles.swatch, { backgroundColor: swatches[value] ?? value }]} />
          ) : (
            <Text style={styles.text}>{capitalize(value)}</Text>
          )}
          <Pressable
            accessibilityLabel={`Remove ${key} filter`}
            hitSlop={6}
            style={styles.close}
            onPress={() => onRemove(key)}
          >
            <Ionicons name="close" size={14} color={theme.colors.neutral(0.9)} />
          </Pressable>
        </View>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: 16,
    gap: 10,
  },
  item: {
    backgroundColor: theme.colors.grayBG,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: theme.radius.xs,
    paddingVertical: 8,
    paddingHorizontal: 10,
    gap: 10,
  },
  swatch: {
    height: 20,
    width: 30,
    borderRadius: 7,
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.neutral(0.2),
  },
  text: {
    fontSize: 15,
  },
  close: {
    backgroundColor: theme.colors.neutral(0.2),
    padding: 4,
    borderRadius: 5,
  },
});
