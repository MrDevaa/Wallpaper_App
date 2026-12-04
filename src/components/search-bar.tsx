import { Feather, Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';

import { theme } from '@/constants/theme';

type Props = {
  value: string;
  onChangeText: (text: string) => void;
};

export function SearchBar({ value, onChangeText }: Props) {
  return (
    <View style={styles.searchBar}>
      <Feather name="search" size={22} color={theme.colors.neutral(0.4)} />
      <TextInput
        value={value}
        onChangeText={onChangeText}
        placeholder="Search for wallpapers..."
        placeholderTextColor={theme.colors.neutral(0.4)}
        returnKeyType="search"
        autoCorrect={false}
        style={styles.input}
      />
      {value.length > 0 && (
        <Pressable
          accessibilityLabel="Clear search"
          hitSlop={8}
          onPress={() => onChangeText('')}
          style={styles.clear}
        >
          <Ionicons name="close" size={20} color={theme.colors.neutral(0.6)} />
        </Pressable>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  searchBar: {
    marginHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderWidth: 1,
    borderColor: theme.colors.grayBG,
    backgroundColor: theme.colors.white,
    padding: 6,
    paddingLeft: 12,
    borderRadius: theme.radius.lg,
    borderCurve: 'continuous',
  },
  input: {
    flex: 1,
    paddingVertical: 10,
    fontSize: 15,
    color: theme.colors.neutral(0.9),
  },
  clear: {
    backgroundColor: theme.colors.neutral(0.1),
    padding: 8,
    borderRadius: theme.radius.sm,
  },
});
