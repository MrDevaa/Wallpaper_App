import { Entypo, Feather, Octicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import * as Haptics from 'expo-haptics';
import { Image } from 'expo-image';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as WebBrowser from 'expo-web-browser';
import { useCallback, useState, type ComponentProps, type ReactNode } from 'react';
import { ActivityIndicator, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Toast, type ToastState } from '@/components/toast';
import { theme } from '@/constants/theme';
import { fitImage, useResponsive } from '@/lib/layout';
import { saveWallpaper, shareWallpaper, type ActionResult } from '@/lib/wallpaper-actions';

type Params = {
  id: string;
  webformatURL: string;
  largeImageURL: string;
  imageWidth: string;
  imageHeight: string;
  user?: string;
  tags?: string;
  pageURL?: string;
};

type Action = 'download' | 'share' | null;

export default function ImageScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<Params>();
  const { width, height } = useResponsive();
  const { top, bottom } = useSafeAreaInsets();

  const [loaded, setLoaded] = useState(false);
  const [busy, setBusy] = useState<Action>(null);
  const [toast, setToast] = useState<ToastState>(null);
  const hideToast = useCallback(() => setToast(null), []);

  // On wide (desktop) web windows, keep the preview at half width; phones use almost the full width.
  const maxWidth = Platform.OS === 'web' && width >= 768 ? Math.min(width * 0.5, 900) : width * 0.92;
  const size = fitImage(
    Number(params.imageWidth),
    Number(params.imageHeight),
    maxWidth,
    height - top - bottom - 180,
  );

  const run = async (action: Exclude<Action, null>) => {
    if (busy) return;
    setBusy(action);
    let result: ActionResult;
    try {
      result = await (action === 'download' ? saveWallpaper : shareWallpaper)(
        params.id,
        params.largeImageURL,
      );
    } catch (e) {
      result = { ok: false, message: e instanceof Error ? e.message : 'Something went wrong' };
    } finally {
      setBusy(null);
    }
    if (Platform.OS !== 'web') {
      Haptics.notificationAsync(
        result.ok ? Haptics.NotificationFeedbackType.Success : Haptics.NotificationFeedbackType.Error,
      );
    }
    // Sharing has its own native feedback; only report its failures.
    if (action === 'download' || !result.ok) {
      setToast({ message: result.message, type: result.ok ? 'success' : 'error', key: Date.now() });
    }
  };

  return (
    <BlurView style={styles.container} tint="dark" intensity={60}>
      <StatusBar style="light" />

      <View style={size}>
        {!loaded && (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color="white" />
          </View>
        )}
        <Image
          style={[styles.image, size]}
          source={params.largeImageURL}
          placeholder={params.webformatURL}
          contentFit="cover"
          transition={150}
          onLoad={() => setLoaded(true)}
          accessibilityLabel={params.tags}
        />
      </View>

      {params.user ? (
        <Text style={styles.credit} onPress={() => params.pageURL && WebBrowser.openBrowserAsync(params.pageURL)}>
          Photo by {params.user} on Pixabay
        </Text>
      ) : null}

      <View style={styles.buttons}>
        <ActionButton delay={100} icon={<Octicons name="x" size={24} color="white" />} label="Close" onPress={() => router.back()} />
        <ActionButton
          delay={200}
          label="Download"
          busy={busy === 'download'}
          icon={<Feather name="download" size={24} color="white" />}
          onPress={() => run('download')}
        />
        <ActionButton
          delay={300}
          label="Share"
          busy={busy === 'share'}
          icon={<Entypo name="share" size={22} color="white" />}
          onPress={() => run('share')}
        />
      </View>

      <Toast toast={toast} onHide={hideToast} bottomOffset={bottom + 24} />
    </BlurView>
  );
}

type ActionButtonProps = {
  icon: ReactNode;
  label: string;
  delay: number;
  busy?: boolean;
  onPress: ComponentProps<typeof Pressable>['onPress'];
};

function ActionButton({ icon, label, delay, busy, onPress }: ActionButtonProps) {
  return (
    <Animated.View entering={FadeInDown.delay(delay)}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        disabled={busy}
        onPress={onPress}
        style={({ pressed }) => [styles.button, pressed && { opacity: 0.7 }]}
      >
        {busy ? <ActivityIndicator size="small" color="white" /> : icon}
      </Pressable>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  image: {
    borderRadius: theme.radius.lg,
    borderWidth: 2,
    backgroundColor: 'rgba(255,255,255,0.1)',
    borderColor: 'rgba(255,255,255,0.1)',
  },
  loading: {
    ...StyleSheet.absoluteFill,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1,
  },
  credit: {
    marginTop: 14,
    color: 'rgba(255,255,255,0.8)',
    fontSize: 13,
  },
  buttons: {
    marginTop: 30,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 50,
  },
  button: {
    height: 52,
    width: 52,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: theme.radius.lg,
    borderCurve: 'continuous',
  },
});
