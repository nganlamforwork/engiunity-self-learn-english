import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Capitalizes the first letter of a string.
 */
export function toSentenceCase(str: string): string {
  if (!str) return "";
  return str.charAt(0).toUpperCase() + str.slice(1);
}

/**
 * Ensures a string has exactly one leading and one trailing forward slash.
 * E.g., "ɪnəveɪtɪv" -> "/ɪnəveɪtɪv/"
 */
export function formatIPA(str: string): string {
  if (!str) return "";
  // Strip all leading and trailing slashes first
  const clean = str.replace(/^\/+|\/+$/g, "");
  return `/${clean}/`;
}
/**
 * Formats a value for a CSV cell, wrapping in quotes and escaping if necessary.
 */
export function formatCSVCell(value: any): string {
  if (value === null || value === undefined) return "";
  const str = value.toString();
  // If the string contains comma, double-quote, or newline, wrap in quotes and escape quotes
  if (str.includes(",") || str.includes('"') || str.includes("\n") || str.includes("\r")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Normalizes a string by removing accent marks/diacritics and non-alphanumeric characters,
 * converting to lowercase and replacing spaces with hyphens.
 * Useful for generating clean filenames.
 */
export function normalizeString(str: string): string {
  if (!str) return "";
  
  return str
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "") // Remove diacritics
    .toLowerCase()
    .replace(/[đĐ]/g, "d") // Handle specific Vietnamese character
    .replace(/[^a-z0-9\s-]/g, "") // Remove non-alphanumeric except spaces and hyphens
    .trim()
    .replace(/\s+/g, "-") // Replace spaces with hyphens
    .replace(/-+/g, "-"); // Collapse multiple hyphens
}
