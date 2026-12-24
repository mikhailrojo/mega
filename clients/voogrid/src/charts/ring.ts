export type RingSegment = {
  key: string;
  color: string;
  dashArray: string;
  dashOffset: number;
};

type RingPart = {
  key: string;
  color: string;
  percent: number;
};

const PERCENT = 100;

export const getRingSegments = (parts: RingPart[], radius: number, gap: number): RingSegment[] => {
  const circumference = 2 * Math.PI * radius;
  return parts
    .reduce<{ segments: RingSegment[]; offset: number }>(
      (state, part) => {
        const length = (part.percent / PERCENT) * circumference;
        const visibleLength = Math.max(0, length - gap);
        const segment = {
          key: part.key,
          color: part.color,
          dashArray: `${visibleLength.toFixed(1)} ${circumference.toFixed(1)}`,
          dashOffset: -state.offset,
        };
        return {
          segments: visibleLength > 0 ? [...state.segments, segment] : state.segments,
          offset: state.offset + length,
        };
      },
      { segments: [], offset: 0 },
    )
    .segments;
};
