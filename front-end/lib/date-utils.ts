import { format } from "date-fns";

/**
 * Standard formats used across the application
 */
export const DATE_FORMATS = {
  DATE: "dd/MM/yyyy",
  TIME: "HH:mm",
  TIME_FULL: "HH:mm:ss",
  DATE_TIME: "HH:mm • dd/MM/yyyy",
  DATE_TIME_FULL: "HH:mm:ss • dd/MM/yyyy",
} as const;

type DateInput = Date | number | string;

function toDate(date: DateInput): Date {
  return new Date(date);
}

/**
 * Formats a date as HH:mm • dd/MM/yyyy
 */
export function formatDateTime(date: DateInput): string {
  if (!date) return "";
  return format(toDate(date), DATE_FORMATS.DATE_TIME);
}

/**
 * Formats a date as HH:mm:ss • dd/MM/yyyy
 */
export function formatFullDateTime(date: DateInput): string {
  if (!date) return "";
  return format(toDate(date), DATE_FORMATS.DATE_TIME_FULL);
}

/**
 * Formats a date as HH:mm
 */
export function formatTime(date: DateInput): string {
  if (!date) return "";
  return format(toDate(date), DATE_FORMATS.TIME);
}

/**
 * Formats a date as HH:mm:ss
 */
export function formatFullTime(date: DateInput): string {
  if (!date) return "";
  return format(toDate(date), DATE_FORMATS.TIME_FULL);
}

/**
 * Formats a date as dd/MM/yyyy
 */
export function formatDate(date: DateInput): string {
  if (!date) return "";
  return format(toDate(date), DATE_FORMATS.DATE);
}
