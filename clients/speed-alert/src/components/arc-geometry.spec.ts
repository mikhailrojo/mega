import { describe, expect, it } from 'vitest';

import { getArcPath, getLimitShare, TRACK_PATH } from './arc-geometry';

describe('getLimitShare', () => {
  it('maps the limit onto the 0-200 scale', () => {
    expect(getLimitShare(100)).toBe(0.5);
  });

  it('keeps a visible sliver for tiny limits and caps at full', () => {
    expect(getLimitShare(0)).toBe(0.02);
    expect(getLimitShare(250)).toBe(1);
  });
});

describe('arc paths', () => {
  it('runs the track from the left end to the right end', () => {
    expect(TRACK_PATH).toBe('M30.0 160.0 A120 120 0 0 1 270.0 160.0');
  });

  it('ends a half arc at the top', () => {
    expect(getArcPath(0.5)).toBe('M30.0 160.0 A120 120 0 0 1 150.0 40.0');
  });
});
