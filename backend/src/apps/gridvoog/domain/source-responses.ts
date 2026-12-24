export type EleringPricePoint = {
  timestamp: number;
  price: number;
};

export type EleringPriceResponse = {
  success: boolean;
  data: Record<string, EleringPricePoint[]>;
};

export type EleringSystemPoint = {
  timestamp: number;
  production: number | null;
  consumption: number | null;
  system_balance: number | null;
  production_renewable: number | null;
};

export type EleringSystemResponse = {
  success: boolean;
  data: EleringSystemPoint[];
};

export type EleringCrossBorderPoint = {
  timestamp: number;
  finland: number | null;
  latvia: number | null;
  estlink_1: number | null;
  estlink_2: number | null;
};

export type EleringCrossBorderResponse = {
  success: boolean;
  data: EleringCrossBorderPoint[];
};

export type NordPoolEntry = {
  deliveryStart: string;
  deliveryEnd: string;
  entryPerArea: Record<string, number>;
};

export type NordPoolResponse = {
  deliveryDateCET: string;
  multiAreaEntries: NordPoolEntry[];
};
