import { FontAwesome6 } from '@expo/vector-icons';
import type { BottomSheetModal } from '@gorhom/bottom-sheet';
import { FlashList, type FlashListRef } from '@shopify/flash-list';
import { useRouter } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import * as WebBrowser from 'expo-web-browser';
import { useCallback, useRef, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { Category, Filters, PixabayImage } from '@/api/pixabay';
import { ActiveFilters } from '@/components/active-filters';
import { Categories } from '@/components/categories';
import { FiltersModal } from '@/components/filters-modal';
import { ImageCard } from '@/components/image-card';
import { SearchBar } from '@/components/search-bar';
import { theme } from '@/constants/theme';
import { useDebouncedValue } from '@/hooks/use-debounced-value';
import { useWallpapers } from '@/hooks/use-wallpapers';
import { useResponsive } from '@/lib/layout';

const LIST_PADDING = 12;
const CARD_MARGIN = 4;
const MIN_QUERY_LENGTH = 3;

export default function HomeScreen() {
  const router = useRouter();
  const { top, bottom } = useSafeAreaInsets();
  const { width, columns } = useResponsive();

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState<Category | null>(null);
  const [filters, setFilters] = useState<Filters>({});

  const listRef = useRef<FlashListRef<PixabayImage>>(null);
  const modalRef = useRef<BottomSheetModal>(null);

  const debouncedSearch = useDebouncedValue(search.trim(), 400);
  const q = debouncedSearch.length >= MIN_QUERY_LENGTH ? debouncedSearch : undefined;

  const {
    images,
    isPending,
    isError,
    error,
    refetch,
    isRefetching,
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
  } = useWallpapers({ q, category, ...filters });

  const columnWidth = (width - LIST_PADDING * 2) / columns - CARD_MARGIN * 2;

  const handleSearch = (text: string) => {
    setSearch(text);
    // A free-text search replaces the category selection.
    if (text.trim().length >= MIN_QUERY_LENGTH) setCategory(null);
  };

  const handleCategory = (next: Category | null) => {
    setCategory(next);
    setSearch('');
  };

  const applyFilters = (next: Filters) => {
    setFilters(next);
    modalRef.current?.dismiss();
  };

  const resetFilters = () => {
    setFilters({});
    modalRef.current?.dismiss();
  };

  const removeFilter = (key: keyof Filters) =>
    setFilters(({ [key]: _removed, ...rest }) => rest);

  const openImage = useCallback(
    (item: PixabayImage) =>
      router.push({
        pathname: '/home/image',
        params: {
          id: String(item.id),
          webformatURL: item.webformatURL,
          largeImageURL: item.largeImageURL,
          imageWidth: String(item.imageWidth),
          imageHeight: String(item.imageHeight),
          user: item.user,
          tags: item.tags,
          pageURL: item.pageURL,
        },
      }),
    [router],
  );

  const header = (
    <View style={styles.listHeader}>
      <SearchBar value={search} onChangeText={handleSearch} />
      <Categories activeCategory={category} onChange={handleCategory} />
      <ActiveFilters filters={filters} onRemove={removeFilter} />
    </View>
  );

  const renderEmpty = () => {
    if (isPending) {
      return <ActivityIndicator size="large" style={styles.state} />;
    }
    if (isError) {
      return (
        <View style={styles.state}>
          <Text style={styles.stateText}>{error.message}</Text>
          <Pressable style={styles.retry} onPress={() => refetch()}>
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      );
    }
    return (
      <View style={styles.state}>
        <Text style={styles.stateText}>No wallpapers found. Try another search or filter.</Text>
      </View>
    );
  };

  const footer = (
    <View style={[styles.footer, { paddingBottom: bottom + 16 }]}>
      {isFetchingNextPage && <ActivityIndicator size="large" />}
      {images.length > 0 && (
        <Text
          style={styles.attribution}
          onPress={() => WebBrowser.openBrowserAsync('https://pixabay.com/')}
        >
          Images provided by Pixabay
        </Text>
      )}
    </View>
  );

  return (
    <View style={[styles.container, { paddingTop: top + 10 }]}>
      <StatusBar style="dark" />

      <View style={styles.header}>
        <Pressable onPress={() => listRef.current?.scrollToTop({ animated: true })}>
          <Text style={styles.title}>Wallpaper</Text>
        </Pressable>
        <Pressable
          accessibilityLabel="Open filters"
          hitSlop={10}
          onPress={() => modalRef.current?.present()}
        >
          <FontAwesome6 name="bars-staggered" size={22} color={theme.colors.neutral(0.7)} />
        </Pressable>
      </View>

      <FlashList
        ref={listRef}
        key={columns}
        data={images}
        masonry
        numColumns={columns}
        keyExtractor={(item) => String(item.id)}
        renderItem={({ item }) => (
          <ImageCard item={item} columnWidth={columnWidth} onPress={openImage} />
        )}
        ListHeaderComponent={header}
        ListEmptyComponent={renderEmpty}
        ListFooterComponent={footer}
        contentContainerStyle={{ paddingHorizontal: LIST_PADDING }}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="on-drag"
        onEndReachedThreshold={0.6}
        onEndReached={() => {
          if (hasNextPage && !isFetchingNextPage) fetchNextPage();
        }}
        refreshControl={
          <RefreshControl refreshing={isRefetching && !isFetchingNextPage} onRefresh={() => void refetch()} />
        }
      />

      <FiltersModal
        modalRef={modalRef}
        filters={filters}
        onApply={applyFilters}
        onReset={resetFilters}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    gap: 15,
    backgroundColor: theme.colors.white,
  },
  header: {
    marginHorizontal: 16,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  title: {
    fontSize: 30,
    fontWeight: theme.fontWeights.semibold,
    color: theme.colors.neutral(0.9),
  },
  listHeader: {
    gap: 15,
    marginHorizontal: -LIST_PADDING,
    marginBottom: 11,
  },
  state: {
    marginTop: 70,
    alignItems: 'center',
    gap: 14,
    paddingHorizontal: 24,
  },
  stateText: {
    textAlign: 'center',
    fontSize: 15,
    color: theme.colors.neutral(0.6),
  },
  retry: {
    backgroundColor: theme.colors.neutral(0.8),
    paddingVertical: 10,
    paddingHorizontal: 24,
    borderRadius: theme.radius.md,
  },
  retryText: {
    color: theme.colors.white,
    fontWeight: theme.fontWeights.medium,
  },
  footer: {
    paddingTop: 16,
    alignItems: 'center',
    gap: 16,
  },
  attribution: {
    fontSize: 12,
    color: theme.colors.neutral(0.5),
    textDecorationLine: 'underline',
  },
});
