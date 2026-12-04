/**
 * Pixabay API client — https://pixabay.com/api/docs/
 *
 * Rules from the Pixabay docs that this client follows:
 * - 100 requests / 60 s per key: responses are cached for 24 h by React Query.
 * - Only the first 500 hits (`totalHits`) of a search can be paginated.
 * - Results must credit Pixabay wherever they are shown (see the home screen footer).
 */

const API_URL = 'https://pixabay.com/api/';
const API_KEY = process.env.EXPO_PUBLIC_PIXABAY_API_KEY;

export const PER_PAGE = 30;

export const CATEGORIES = [
  'backgrounds',
  'fashion',
  'nature',
  'science',
  'education',
  'feelings',
  'health',
  'people',
  'religion',
  'places',
  'animals',
  'industry',
  'computer',
  'food',
  'sports',
  'transportation',
  'travel',
  'buildings',
  'business',
  'music',
] as const;

export const ORDERS = ['popular', 'latest'] as const;
export const ORIENTATIONS = ['horizontal', 'vertical'] as const;
export const IMAGE_TYPES = ['photo', 'illustration', 'vector'] as const;
export const COLORS = [
  'red',
  'orange',
  'yellow',
  'green',
  'turquoise',
  'blue',
  'lilac',
  'pink',
  'gray',
  'black',
  'brown',
  'white',
] as const;

export type Category = (typeof CATEGORIES)[number];
export type Order = (typeof ORDERS)[number];
export type Orientation = (typeof ORIENTATIONS)[number];
export type ImageType = (typeof IMAGE_TYPES)[number];
export type Color = (typeof COLORS)[number];

/** User-selectable filters, named exactly like the Pixabay query parameters. */
export type Filters = {
  order?: Order;
  orientation?: Orientation;
  image_type?: ImageType;
  colors?: Color;
};

export type SearchParams = Filters & {
  q?: string;
  category?: Category | null;
  page?: number;
};

export type PixabayImage = {
  id: number;
  pageURL: string;
  type: string;
  tags: string;
  previewURL: string;
  webformatURL: string;
  webformatWidth: number;
  webformatHeight: number;
  largeImageURL: string;
  imageWidth: number;
  imageHeight: number;
  views: number;
  downloads: number;
  likes: number;
  user: string;
  user_id: number;
  userImageURL: string;
};

export type PixabayResponse = {
  total: number;
  totalHits: number;
  hits: PixabayImage[];
};

export class PixabayError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = 'PixabayError';
  }
}

export function buildSearchUrl(params: SearchParams = {}, apiKey = API_KEY): string {
  if (!apiKey) {
    throw new PixabayError(
      'Missing Pixabay API key. Set EXPO_PUBLIC_PIXABAY_API_KEY in your .env file.',
    );
  }

  const query = new URLSearchParams({
    key: apiKey,
    per_page: String(PER_PAGE),
    safesearch: 'true',
    page: String(params.page ?? 1),
  });

  const { page: _page, ...rest } = params;
  for (const [key, value] of Object.entries(rest)) {
    if (value !== undefined && value !== null && value !== '') {
      query.set(key, String(value).trim());
    }
  }

  return `${API_URL}?${query.toString()}`;
}

export async function searchImages(
  params: SearchParams = {},
  signal?: AbortSignal,
): Promise<PixabayResponse> {
  const response = await fetch(buildSearchUrl(params), { signal });

  if (!response.ok) {
    // Pixabay returns a plain-text body on errors (e.g. "[ERROR 400] Invalid API key").
    const text = await response.text().catch(() => '');
    const message =
      response.status === 429
        ? 'Too many requests. Please wait a minute and try again.'
        : text || `Request failed (${response.status})`;
    throw new PixabayError(message, response.status);
  }

  return (await response.json()) as PixabayResponse;
}
