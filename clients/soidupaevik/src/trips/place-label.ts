export type PlaceAddress = {
  district: string | null;
  street: string | null;
  city: string | null;
};

export type PlaceLabels = {
  startLabel: string;
  endLabel: string;
};

const DISTRICT_SUFFIX = / linnaosa$/;
const DISTRICT_NAMES: Record<string, string> = { Kesklinna: 'Kesklinn' };

export const getDistrictName = (district: string): string => {
  const shortName = district.replace(DISTRICT_SUFFIX, '');
  return DISTRICT_NAMES[shortName] ?? shortName;
};

const getLabel = (address: PlaceAddress | null, unknownPlace: string): string => {
  if (address === null) {
    return '';
  }
  return address.district === null ? (address.street ?? address.city ?? unknownPlace) : getDistrictName(address.district);
};

export const getPlaceLabels = (start: PlaceAddress | null, end: PlaceAddress | null, unknownPlace: string): PlaceLabels => {
  const labels = { startLabel: getLabel(start, unknownPlace), endLabel: getLabel(end, unknownPlace) };
  const startStreet = start?.street ?? null;
  const endStreet = end?.street ?? null;
  return labels.startLabel === labels.endLabel && startStreet !== null && endStreet !== null ? { startLabel: startStreet, endLabel: endStreet } : labels;
};
