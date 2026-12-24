import { describe, expect, it } from 'vitest';
import { getSankeyLayout } from './sankey';
import { getGapAreaPoints, getNiceMax, getPolylinePoints } from './line-chart';
import { getRingSegments } from './ring';
import { formatCents, formatSignedPercent, getWidthPercent } from '../format/format';

const SANKEY_OPTIONS = { width: 158, height: 280, barWidth: 10, stackGap: 16 };

describe('getSankeyLayout', () => {
  const layout = getSankeyLayout(
    [
      { key: 'own', mw: 557, color: 'gray' },
      { key: 'FI', mw: 712, color: 'blue' },
    ],
    [
      { key: 'demand', mw: 963, color: 'orange' },
      { key: 'LV', mw: 311, color: 'silver' },
    ],
    'black',
    SANKEY_OPTIONS,
  );

  it('keeps node heights proportional to megawatts', () => {
    const [own, finland] = layout.inflowNodes;
    expect(own && finland && (finland.bottom - finland.top) / (own.bottom - own.top)).toBeCloseTo(712 / 557, 3);
  });

  it('fits both stacks into the plot height', () => {
    expect(layout.outflowNodes.at(-1)?.bottom).toBeCloseTo(SANKEY_OPTIONS.height, 1);
  });

  it('draws one ribbon per flow and a center bar', () => {
    expect(layout.ribbons).toHaveLength(4);
    expect(layout.bars.map((bar) => bar.key)).toContain('center');
  });

  it('survives empty input', () => {
    expect(getSankeyLayout([], [], 'black', SANKEY_OPTIONS).ribbons).toEqual([]);
  });
});

describe('line chart helpers', () => {
  const box = { width: 100, height: 50, top: 0, maxValue: 10 };

  it('maps first and last values to the edges', () => {
    expect(getPolylinePoints([0, 10], box)).toBe('0.0,50.0 100.0,0.0');
  });

  it('closes the gap area back along the lower line', () => {
    expect(getGapAreaPoints([10, 10], [0, 0], box)).toBe('0.0,0.0 100.0,0.0 100.0,50.0 0.0,50.0');
  });

  it('rounds the scale up to a clean step', () => {
    expect(getNiceMax([142.3, 77], 50)).toBe(150);
  });
});

describe('getRingSegments', () => {
  it('lays segments one after another around the ring', () => {
    const segments = getRingSegments(
      [
        { key: 'own', color: 'gray', percent: 50 },
        { key: 'import', color: 'blue', percent: 50 },
      ],
      50,
      3,
    );
    expect(segments).toHaveLength(2);
    expect(segments.at(1)?.dashOffset).toBeCloseTo(-Math.PI * 50, 1);
  });

  it('skips empty parts', () => {
    expect(getRingSegments([{ key: 'import', color: 'blue', percent: 0 }], 50, 3)).toEqual([]);
  });
});

describe('format', () => {
  it('turns euro per megawatt hour into cents per kilowatt hour', () => {
    expect(formatCents(109.94)).toBe('11,0');
  });

  it('adds a plus sign to positive percents', () => {
    expect(formatSignedPercent(59)).toBe('+59%');
    expect(formatSignedPercent(-12)).toBe('-12%');
  });

  it('builds a width percent', () => {
    expect(getWidthPercent(69.3, 110)).toBe('63%');
  });
});
