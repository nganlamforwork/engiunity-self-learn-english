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
