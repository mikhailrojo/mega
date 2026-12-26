export type KpBlock = {
  startMs: number;
  kp: number;
};

export type OutlookDay = {
  date: string;
  largestKp: number;
};

export type CloudHour = {
  timeMs: number;
  cloudCover: number;
};

export type SpaceWeather = {
  kpBlocks: KpBlock[];
  outlookDays: OutlookDay[];
};

export type Coordinates = {
  latitude: number;
  longitude: number;
};

export type SourceData = {
  generatedAt: Date;
  coordinates: Coordinates;
  spaceWeather: SpaceWeather;
  cloudHours: CloudHour[];
};

export type AuroraStation = {
  name: string;
  latitude: number;
  longitude: number;
  measuredAtMs: number;
  isActive: boolean;
};
