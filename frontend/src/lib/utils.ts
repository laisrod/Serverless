import { clsx, type ClassValue } from 'clsx';

export const cn = (...inputs: ClassValue[]): string => clsx(inputs);

export const toIsoDate = (value: string): string => new Date(value).toISOString();

export const toInputDateTime = (isoDate: string): string => {
  const date = new Date(isoDate);
  const tzOffset = date.getTimezoneOffset() * 60_000;
  return new Date(date.getTime() - tzOffset).toISOString().slice(0, 16);
};
