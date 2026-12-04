import { useInfiniteQuery } from '@tanstack/react-query';
import { useMemo } from 'react';

import { PER_PAGE, searchImages, type PixabayImage, type SearchParams } from '@/api/pixabay';

/** Pixabay asks clients to cache requests for 24 hours. */
const ONE_DAY = 24 * 60 * 60 * 1000;

export function useWallpapers(params: Omit<SearchParams, 'page'>) {
  const query = useInfiniteQuery({
    queryKey: ['wallpapers', params],
    queryFn: ({ pageParam, signal }) => searchImages({ ...params, page: pageParam }, signal),
    initialPageParam: 1,
    // Pixabay only lets you page through the first `totalHits` (max 500) results;
    // asking for a page past that returns HTTP 400.
    getNextPageParam: (lastPage, _all, lastPageParam) =>
      lastPageParam * PER_PAGE < lastPage.totalHits ? lastPageParam + 1 : undefined,
    staleTime: ONE_DAY,
    gcTime: ONE_DAY,
  });

  // The same image can show up on two pages when results shift; FlashList needs unique keys.
  const images = useMemo<PixabayImage[]>(() => {
    const seen = new Set<number>();
    const out: PixabayImage[] = [];
    for (const page of query.data?.pages ?? []) {
      for (const hit of page.hits) {
        if (!seen.has(hit.id)) {
          seen.add(hit.id);
          out.push(hit);
        }
      }
    }
    return out;
  }, [query.data]);

  return { ...query, images };
}
