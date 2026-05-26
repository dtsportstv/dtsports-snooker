import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * Merge Tailwind classes with proper conflict resolution.
 * Use this everywhere component variants need to be composable.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
