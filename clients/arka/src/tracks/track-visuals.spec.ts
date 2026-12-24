import { describe, expect, it } from 'vitest';
import { getTrackGradient, getWaveformBars, TRACK_GRADIENTS } from './track-visuals';

describe('getWaveformBars', () => {
  it('is stable for the same track and bounded between 0.25 and 1', () => {
    const bars = getWaveformBars('birds', 20);
    expect(bars).toEqual(getWaveformBars('birds', 20));
    expect(bars).toHaveLength(20);
    bars.forEach((bar) => {
      expect(bar).toBeGreaterThanOrEqual(0.25);
      expect(bar).toBeLessThanOrEqual(1);
    });
  });

  it('differs between tracks', () => {
    expect(getWaveformBars('birds', 8)).not.toEqual(getWaveformBars('chimes', 8));
  });
});

describe('getTrackGradient', () => {
  it('cycles through the palette', () => {
    expect(getTrackGradient(TRACK_GRADIENTS.length)).toEqual(TRACK_GRADIENTS.at(0));
  });
});
