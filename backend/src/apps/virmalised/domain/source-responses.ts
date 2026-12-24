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
