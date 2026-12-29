import { format } from 'date-fns';
import { nb } from 'date-fns/locale';

export const formatFullDate = (date?: string) => {
  if (!date) return '';

  return format(new Date(date), 'dd.MM.yyyy HH:mm', { locale: nb });
};

export const formatShortDate = (date?: string) => {
  if (!date) return '';

  return format(new Date(date), 'dd.MM.yyyy', { locale: nb });
};

export const formatTime = (date?: string) => {
  if (!date) return '';

  return format(new Date(date), 'HH:mm', { locale: nb });
};

export const formatDate = (date: string | Date | undefined) => {
  if (!date) return '';

  if (date instanceof Date) {
    return format(date, 'd. MMMM yyyy', { locale: nb });
  }
  return format(new Date(date), 'd. MMMM yyyy', { locale: nb });
};
