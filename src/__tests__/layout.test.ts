import { describe, expect, it } from '@jest/globals';

import { fitImage, getCardHeight, getColumnCount } from '@/lib/layout';

describe('layout helpers', () => {
  it('picks columns by width', () => {
    expect(getColumnCount(390)).toBe(2);
    expect(getColumnCount(800)).toBe(3);
    expect(getColumnCount(1280)).toBe(4);
  });

  it('keeps card aspect ratio within bounds', () => {
    expect(getCardHeight(1000, 1500, 100)).toBe(150);
    expect(getCardHeight(4000, 1000, 100)).toBe(60);
    expect(getCardHeight(1000, 5000, 100)).toBe(180);
    expect(getCardHeight(0, 0, 100)).toBe(100);
  });

  it('fits an image in a box', () => {
    expect(fitImage(2000, 1000, 400, 800)).toEqual({ width: 400, height: 200 });
    expect(fitImage(1000, 3000, 400, 600)).toEqual({ width: 200, height: 600 });
  });
});
