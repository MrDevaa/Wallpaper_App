import {
  BottomSheetBackdrop,
  BottomSheetModal,
  BottomSheetScrollView,
  type BottomSheetBackdropProps,
} from '@gorhom/bottom-sheet';
import { BlurView } from 'expo-blur';
import { useState, type RefObject } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { COLORS, IMAGE_TYPES, ORDERS, ORIENTATIONS, type Filters } from '@/api/pixabay';
import { swatches, theme } from '@/constants/theme';
import { capitalize } from '@/lib/layout';

type Props = {
  modalRef: RefObject<BottomSheetModal | null>;
  filters: Filters;
  onApply: (filters: Filters) => void;
  onReset: () => void;
};

const SECTIONS = [
  { key: 'order', title: 'Order', values: ORDERS },
  { key: 'orientation', title: 'Orientation', values: ORIENTATIONS },
  { key: 'image_type', title: 'Type', values: IMAGE_TYPES },
  { key: 'colors', title: 'Colors', values: COLORS },
] as const;

export function FiltersModal({ modalRef, ...contentProps }: Props) {
  return (
    <BottomSheetModal
      ref={modalRef}
      snapPoints={['75%']}
      enableDynamicSizing={false}
      enablePanDownToClose
      backdropComponent={Backdrop}
    >
      {/* The content unmounts when the sheet is dismissed, so each opening starts from the applied filters. */}
      <FiltersContent {...contentProps} />
    </BottomSheetModal>
  );
}

function FiltersContent({ filters, onApply, onReset }: Omit<Props, 'modalRef'>) {
  const { bottom } = useSafeAreaInsets();
  // Selections are drafted locally and only committed on "Apply",
  // so the grid does not refetch on every tap.
  const [draft, setDraft] = useState<Filters>(filters);

  const toggle = (key: keyof Filters, value: string) =>
    setDraft((prev) => ({ ...prev, [key]: prev[key] === value ? undefined : value }));

  return (
    <BottomSheetScrollView contentContainerStyle={[styles.content, { paddingBottom: bottom + 20 }]}>
        <Text style={styles.heading}>Filters</Text>

        {SECTIONS.map((section, index) => (
          <Animated.View
            key={section.key}
            entering={FadeInDown.delay(index * 100 + 100).springify().damping(11)}
            style={styles.section}
          >
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.row}>
              {section.values.map((value) => {
                const isActive = draft[section.key] === value;
                return section.key === 'colors' ? (
                  <Pressable
                    key={value}
                    accessibilityLabel={value}
                    accessibilityState={{ selected: isActive }}
                    onPress={() => toggle(section.key, value)}
                    style={[
                      styles.colorWrapper,
                      { borderColor: isActive ? theme.colors.neutral(0.4) : 'transparent' },
                    ]}
                  >
                    <View style={[styles.color, { backgroundColor: swatches[value] }]} />
                  </Pressable>
                ) : (
                  <Pressable
                    key={value}
                    accessibilityState={{ selected: isActive }}
                    onPress={() => toggle(section.key, value)}
                    style={[styles.chip, isActive && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, isActive && styles.chipTextActive]}>
                      {capitalize(value)}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </Animated.View>
        ))}

        <Animated.View
          entering={FadeInDown.delay(500).springify().damping(11)}
          style={styles.buttons}
        >
          <Pressable style={styles.resetButton} onPress={onReset}>
            <Text style={[styles.buttonText, { color: theme.colors.neutral(0.9) }]}>Reset</Text>
          </Pressable>
          <Pressable style={styles.applyButton} onPress={() => onApply(draft)}>
            <Text style={[styles.buttonText, { color: theme.colors.white }]}>Apply</Text>
          </Pressable>
        </Animated.View>
    </BottomSheetScrollView>
  );
}

function Backdrop(props: BottomSheetBackdropProps) {
  return (
    <BottomSheetBackdrop
      {...props}
      appearsOnIndex={0}
      disappearsOnIndex={-1}
      opacity={0.5}
      pressBehavior="close"
    >
      <BlurView style={StyleSheet.absoluteFill} tint="dark" intensity={25} />
    </BottomSheetBackdrop>
  );
}

const styles = StyleSheet.create({
  content: {
    gap: 15,
    paddingVertical: 10,
    paddingHorizontal: 20,
  },
  heading: {
    fontSize: 28,
    fontWeight: theme.fontWeights.semibold,
    color: theme.colors.neutral(0.8),
    marginBottom: 5,
  },
  section: {
    gap: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: theme.fontWeights.medium,
    color: theme.colors.neutral(0.8),
  },
  row: {
    gap: 10,
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  chip: {
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderWidth: 1,
    borderColor: theme.colors.grayBG,
    backgroundColor: theme.colors.white,
    borderRadius: theme.radius.xs,
    borderCurve: 'continuous',
  },
  chipActive: {
    backgroundColor: theme.colors.neutral(0.7),
  },
  chipText: {
    color: theme.colors.neutral(0.7),
  },
  chipTextActive: {
    color: theme.colors.white,
  },
  colorWrapper: {
    padding: 3,
    borderRadius: theme.radius.sm,
    borderWidth: 2,
    borderCurve: 'continuous',
  },
  color: {
    height: 30,
    width: 40,
    borderRadius: theme.radius.sm - 3,
    borderCurve: 'continuous',
    borderWidth: StyleSheet.hairlineWidth,
    borderColor: theme.colors.neutral(0.15),
  },
  buttons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 10,
  },
  applyButton: {
    flex: 1,
    backgroundColor: theme.colors.neutral(0.8),
    padding: 12,
    alignItems: 'center',
    borderRadius: theme.radius.md,
    borderCurve: 'continuous',
  },
  resetButton: {
    flex: 1,
    backgroundColor: theme.colors.neutral(0.03),
    padding: 12,
    alignItems: 'center',
    borderRadius: theme.radius.md,
    borderCurve: 'continuous',
    borderWidth: 2,
    borderColor: theme.colors.grayBG,
  },
  buttonText: {
    fontSize: 17,
  },
});
