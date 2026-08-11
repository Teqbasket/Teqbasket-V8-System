import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

/**
 * High-performance class merger for the APN Design Mesh.
 * Combines clsx for conditional logic and tailwind-merge to prevent class collisions.
 */
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}
