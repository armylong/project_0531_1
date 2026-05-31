import dayjs from 'dayjs';

export const formatDate = (date: string | Date, format = 'YYYY-MM-DD HH:mm') => {
  if (!date) return '-';
  return dayjs(date).format(format);
};

export const formatDateTime = (date: string | Date) => {
  return formatDate(date, 'YYYY-MM-DD HH:mm:ss');
};

export const formatCurrency = (amount: number) => {
  if (amount === undefined || amount === null) return '¥0.00';
  return `¥${Number(amount).toFixed(2)}`;
};

export const formatNumber = (num: number, decimals = 0) => {
  if (num === undefined || num === null) return '0';
  return Number(num).toFixed(decimals);
};

export const formatDuration = (minutes: number) => {
  if (!minutes) return '-';
  const hours = Math.floor(minutes / 60);
  const mins = minutes % 60;
  if (hours > 0) {
    return `${hours}小时${mins}分钟`;
  }
  return `${mins}分钟`;
};

export const formatEnergy = (kwh: number) => {
  if (kwh === undefined || kwh === null) return '0 kWh';
  return `${Number(kwh).toFixed(2)} kWh`;
};

export const formatPower = (kw: number) => {
  if (kw === undefined || kw === null) return '0 kW';
  return `${Number(kw).toFixed(1)} kW`;
};
