import { describe, expect, it } from 'vitest';
import { formatRecordingDuration, getShownRecordedSeconds } from './recording';

describe('formatRecordingDuration', () => {
  it('formats seconds as m:ss and clamps to the recording limit', () => {
    expect(formatRecordingDuration(0)).toBe('0:00');
    expect(formatRecordingDuration(7.9)).toBe('0:07');
    expect(formatRecordingDuration(42)).toBe('0:30');
    expect(formatRecordingDuration(-3)).toBe('0:00');
  });
});

describe('getShownRecordedSeconds', () => {
  it('shows the live time while recording and nothing before it', () => {
    expect(getShownRecordedSeconds('recording', 4200, 0)).toBe(4.2);
    expect(getShownRecordedSeconds('idle', 4200, 3000)).toBe(0);
  });

  it('keeps the recorded length after the recorder resets to zero', () => {
    expect(getShownRecordedSeconds('recorded', 0, 5300)).toBe(5.3);
    expect(getShownRecordedSeconds('recorded', 30000, 0)).toBe(30);
  });
});
