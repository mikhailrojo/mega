import { describe, expect, it } from 'vitest';
import { getSoundGradient, getWaveformBars, OWN_SOUND_GRADIENT, TRACK_GRADIENTS } from './track-visuals';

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

describe('getSoundGradient', () => {
  it('keeps the same palette color for a sound and a separate one for own sounds', () => {
    expect(getSoundGradient('rooster', false)).toEqual(getSoundGradient('rooster', false));
    expect(TRACK_GRADIENTS).toContainEqual(getSoundGradient('rooster', false));
    expect(getSoundGradient('rooster', true)).toEqual(OWN_SOUND_GRADIENT);
  });
});
