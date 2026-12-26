export type NoaaKpRow = {
  time_tag: string;
  kp: number;
  observed: string;
  noaa_scale: string | null;
};

export type OpenMeteoResponse = {
  hourly: {
    time: string[];
    cloud_cover: (number | null)[];
  };
};

export type FmiStationRow = {
  Time: string;
  'R-index': number | null;
  'Geographic latitude': number;
  'Geographic longitude': number;
  'Limit value lower': number;
  Station: string;
};

export type FmiActivityResponse = {
  data: Record<string, FmiStationRow>;
};
