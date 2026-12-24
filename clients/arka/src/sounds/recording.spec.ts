import { describe, expect, it } from 'vitest';
import { formatRecordingDuration } from './recording';

describe('formatRecordingDuration', () => {
  it('formats seconds as m:ss and clamps to the recording limit', () => {
    expect(formatRecordingDuration(0)).toBe('0:00');
    expect(formatRecordingDuration(7.9)).toBe('0:07');
    expect(formatRecordingDuration(42)).toBe('0:30');
    expect(formatRecordingDuration(-3)).toBe('0:00');
  });
});
