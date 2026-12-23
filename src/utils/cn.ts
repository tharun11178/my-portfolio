export type ClassValue = string | number | boolean | null | undefined

/**
 * Joins truthy class name strings without extra runtime dependencies.
 */
export function cn(...inputs: ClassValue[]): string {
  return inputs.filter((value) => typeof value === 'string' && value.trim().length > 0).join(' ')
}
