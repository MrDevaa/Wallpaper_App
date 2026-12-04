import { useEffect } from 'react';
import { StyleSheet, Text } from 'react-native';
import Animated, { FadeInDown, FadeOutDown } from 'react-native-reanimated';

import { theme } from '@/constants/theme';

export type ToastState = { message: string; type: 'success' | 'error'; key: number } | null;

type Props = {
  toast: ToastState;
  onHide: () => void;
  bottomOffset?: number;
  duration?: number;
};

/** Minimal self-dismissing toast; render it last so it sits above the screen content. */
export function Toast({ toast, onHide, bottomOffset = 40, duration = 2500 }: Props) {
  useEffect(() => {
    if (!toast) return;
    const id = setTimeout(onHide, duration);
    return () => clearTimeout(id);
  }, [toast, onHide, duration]);

  if (!toast) return null;

  return (
    <Animated.View
      key={toast.key}
      entering={FadeInDown.springify().damping(14)}
      exiting={FadeOutDown}
      accessibilityLiveRegion="polite"
      style={[
        styles.toast,
        { bottom: bottomOffset },
        toast.type === 'error' && { backgroundColor: theme.colors.danger },
      ]}
    >
      <Text style={styles.text}>{toast.message}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  toast: {
    position: 'absolute',
    alignSelf: 'center',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: theme.radius.xl,
    borderCurve: 'continuous',
    backgroundColor: 'rgba(255,255,255,0.18)',
  },
  text: {
    color: theme.colors.white,
    fontSize: 15,
    fontWeight: theme.fontWeights.medium,
  },
});
