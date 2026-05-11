import { differenceInMonths, isValid } from 'date-fns';

export function calculateAgeInMonths(dob) {
  if (!dob) return 0;
  const birthDate = typeof dob === 'string' ? new Date(dob) : dob;
  if (!isValid(birthDate)) return 0;
  return Math.max(0, differenceInMonths(new Date(), birthDate));
}

export function getAgeCategory(months) {
  if (months < 6) return '0-5 months';
  if (months < 12) return '6-11 months';
  if (months < 24) return '12-23 months';
  if (months < 36) return '24-35 months';
  if (months < 48) return '36-47 months';
  if (months < 60) return '48-59 months';
  return '60+ months';
}

export const AGE_CATEGORIES = [
  '0-5 months',
  '6-11 months',
  '12-23 months',
  '24-35 months',
  '36-47 months',
  '48-59 months',
  '60+ months',
];

export function formatDate(dateString) {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function parseExcelDate(value) {
  if (!value) return '';
  if (typeof value === 'number') {
    const date = new Date((value - 25569) * 86400 * 1000);
    return date.toISOString().split('T')[0];
  }
  if (typeof value === 'string') {
    const parsed = new Date(value);
    if (isValid(parsed)) return parsed.toISOString().split('T')[0];
  }
  return '';
}
