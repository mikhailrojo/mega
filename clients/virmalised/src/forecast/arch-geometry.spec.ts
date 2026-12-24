import { describe, expect, it } from 'vitest';
import { ARCH_VIEW_WIDTH, getCurvePath, getCurvePoints, getLabelPosition, getMoonPath } from './arch-geometry';

describe('arch geometry', () => {
  it('puts a higher chance higher in the window', () => {
    const [tonight, tomorrow] = getCurvePoints([90, 10]);
    expect(tonight && tomorrow && tonight.y < tomorrow.y).toBe(true);
  });

  it('draws the curve across the whole window', () => {
    const path = getCurvePath(getCurvePoints([10, 20, 30]));
    expect(path.startsWith('M0 ')).toBe(true);
    expect(path).toContain(`L${ARCH_VIEW_WIDTH} `);
    expect(getCurvePath([])).toBe('');
  });

  it('keeps the TONIGHT label inside the rounded top', () => {
    const [tonight] = getCurvePoints([90]);
    const label = tonight && getLabelPosition(tonight, 'TONIGHT');
    expect(label && label.x - 'TONIGHT'.length * 3.6).toBeGreaterThan(0);
    expect(label?.y).toBeLessThan(tonight?.y ?? 0);
  });

  it('lights the right side of a waxing moon and the left side of a waning one', () => {
    expect(getMoonPath(0.2, 50, 50, 10)).toContain('A10 10 0 0 1 50.0 60.0');
    expect(getMoonPath(0.8, 50, 50, 10)).toContain('A10 10 0 0 0 50.0 60.0');
  });
});
