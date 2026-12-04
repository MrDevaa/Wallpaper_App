import { describe, expect, it } from '@jest/globals';

import { buildSearchUrl, PER_PAGE } from '@/api/pixabay';

const parse = (url: string) => new URL(url).searchParams;

describe('buildSearchUrl', () => {
  it('uses sane defaults', () => {
    const params = parse(buildSearchUrl({}, 'KEY'));
    expect(params.get('key')).toBe('KEY');
    expect(params.get('page')).toBe('1');
    expect(params.get('per_page')).toBe(String(PER_PAGE));
    expect(params.get('safesearch')).toBe('true');
  });

  it('maps filters to Pixabay parameter names and encodes the query', () => {
    const params = parse(
      buildSearchUrl(
        { q: 'red car & sky', category: 'nature', image_type: 'photo', colors: 'blue', page: 3 },
        'KEY',
      ),
    );
    expect(params.get('q')).toBe('red car & sky');
    expect(params.get('category')).toBe('nature');
    expect(params.get('image_type')).toBe('photo');
    expect(params.get('colors')).toBe('blue');
    expect(params.get('page')).toBe('3');
  });

  it('skips empty values', () => {
    const params = parse(buildSearchUrl({ q: '', category: null, order: undefined }, 'KEY'));
    expect(params.has('q')).toBe(false);
    expect(params.has('category')).toBe(false);
    expect(params.has('order')).toBe(false);
  });

  it('throws a helpful error without an API key', () => {
    expect(() => buildSearchUrl({}, '')).toThrow(/EXPO_PUBLIC_PIXABAY_API_KEY/);
  });
});
