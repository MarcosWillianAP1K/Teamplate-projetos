import { clsx, type ClassValue } from "clsx";

/**
 * Junta classes CSS condicionais: cn("button", ativo && "button--active") → "button button--active".
 */
export function cn(...inputs: ClassValue[]): string {
  return clsx(inputs);
}
