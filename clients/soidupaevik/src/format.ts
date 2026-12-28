const THIN_SPACE = ' ';

export const getGroupedNumber = (value: number): string => String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, THIN_SPACE);

export const getKmText = (km: number): string => (km < 100 ? km.toFixed(1).replace('.', ',') : getGroupedNumber(km));

export const getEuroText = (euro: number): string => (euro % 1 === 0 ? getGroupedNumber(euro) : euro.toFixed(2).replace('.', ','));

export const getRateText = (ratePerKm: number): string => ratePerKm.toFixed(3).replace(/0$/, '').replace('.', ',');

const CENTS = 100;

export const getMoneyText = (euro: number): string => {
  const cents = Math.round(euro * CENTS);
  return `${getGroupedNumber(Math.floor(cents / CENTS))},${String(cents % CENTS).padStart(2, '0')}`;
};

const MONTH_NAMES_ET = ['jaanuar', 'veebruar', 'märts', 'aprill', 'mai', 'juuni', 'juuli', 'august', 'september', 'oktoober', 'november', 'detsember'];

export const getMonthNameEt = (month: number): string => MONTH_NAMES_ET[month] ?? '';

const MONTH_NAMES_FI = ['tammikuu', 'helmikuu', 'maaliskuu', 'huhtikuu', 'toukokuu', 'kesäkuu', 'heinäkuu', 'elokuu', 'syyskuu', 'lokakuu', 'marraskuu', 'joulukuu'];

export const getMonthNameFi = (month: number): string => MONTH_NAMES_FI[month] ?? '';

const getTwoDigits = (value: number): string => String(value).padStart(2, '0');

export const getDateText = (timestamp: number): string => {
  const date = new Date(timestamp);
  return `${getTwoDigits(date.getDate())}.${getTwoDigits(date.getMonth() + 1)}`;
};

export const getTimeText = (timestamp: number): string => {
  const date = new Date(timestamp);
  return `${getTwoDigits(date.getHours())}:${getTwoDigits(date.getMinutes())}`;
};

export const getFullDateText = (timestamp: number): string => {
  const date = new Date(timestamp);
  return `${getDateText(timestamp)}.${date.getFullYear()}`;
};

export const getCapitalized = (text: string): string => `${text.charAt(0).toUpperCase()}${text.slice(1)}`;
