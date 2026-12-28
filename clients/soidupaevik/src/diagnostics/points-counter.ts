export type PointsToday = {
  day: string;
  count: number;
};

export const getDayKey = (timestamp: number): string => {
  const date = new Date(timestamp);
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
};

export const getPointsTodayAdded = (current: PointsToday | null, day: string, added: number): PointsToday =>
  current !== null && current.day === day ? { day, count: current.count + added } : { day, count: added };
