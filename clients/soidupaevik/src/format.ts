const THIN_SPACE = ' ';

export const getGroupedNumber = (value: number): string => String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, THIN_SPACE);

export const getKmText = (km: number): string => (km < 100 ? km.toFixed(1).replace('.', ',') : getGroupedNumber(km));

export const getEuroText = (euro: number): string => (euro % 1 === 0 ? getGroupedNumber(euro) : euro.toFixed(2).replace('.', ','));

const MONTH_NAMES = ['январь', 'февраль', 'март', 'апрель', 'май', 'июнь', 'июль', 'август', 'сентябрь', 'октябрь', 'ноябрь', 'декабрь'];
const MONTH_NAMES_ET = ['jaanuar', 'veebruar', 'märts', 'aprill', 'mai', 'juuni', 'juuli', 'august', 'september', 'oktoober', 'november', 'detsember'];

export const getMonthName = (month: number): string => MONTH_NAMES[month] ?? '';

export const getMonthNameEt = (month: number): string => MONTH_NAMES_ET[month] ?? '';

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
