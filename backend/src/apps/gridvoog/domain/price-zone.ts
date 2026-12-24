export type PriceZone = 'EE' | 'FI' | 'LV' | 'LT' | 'PL' | 'SE3' | 'SE4';

export type PricePoint = {
  timestampMs: number;
  price: number;
};

export type ZonePrices = Partial<Record<PriceZone, PricePoint[]>>;
