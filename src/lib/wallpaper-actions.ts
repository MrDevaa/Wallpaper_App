import { File, Paths } from 'expo-file-system';
import { Asset, requestPermissionsAsync } from 'expo-media-library';
import * as Sharing from 'expo-sharing';
import * as WebBrowser from 'expo-web-browser';
import { Platform } from 'react-native';

function extensionOf(url: string): string {
  const match = /\.(jpe?g|png|webp)(?:\?|$)/i.exec(url);
  return match ? match[1].toLowerCase() : 'jpg';
}

/** Downloads the image into the app cache (overwriting any previous copy) and returns it. */
async function downloadToCache(id: string, url: string): Promise<File> {
  const destination = new File(Paths.cache, `pixabay-${id}.${extensionOf(url)}`);
  return File.downloadFileAsync(url, destination, { idempotent: true });
}

export type ActionResult = { ok: true; message: string } | { ok: false; message: string };

/** Saves the wallpaper to the device photo gallery. */
export async function saveWallpaper(id: string, url: string): Promise<ActionResult> {
  if (Platform.OS === 'web') {
    await WebBrowser.openBrowserAsync(url);
    return { ok: true, message: 'Image opened in a new tab' };
  }

  const { granted } = await requestPermissionsAsync(true, ['photo']);
  if (!granted) {
    return { ok: false, message: 'Permission to save photos was denied' };
  }

  const file = await downloadToCache(id, url);
  await Asset.create(file.uri);
  return { ok: true, message: 'Wallpaper saved to your gallery' };
}

/** Opens the native share sheet with the image file. */
export async function shareWallpaper(id: string, url: string): Promise<ActionResult> {
  if (Platform.OS === 'web' || !(await Sharing.isAvailableAsync())) {
    if (Platform.OS === 'web' && navigator.share) {
      await navigator.share({ url });
      return { ok: true, message: 'Shared' };
    }
    return { ok: false, message: 'Sharing is not available on this device' };
  }

  const file = await downloadToCache(id, url);
  await Sharing.shareAsync(file.uri, { mimeType: file.type || 'image/jpeg', dialogTitle: 'Share wallpaper' });
  return { ok: true, message: 'Shared' };
}
