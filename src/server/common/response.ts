/**
 * Uniform Service Result Wrapper for backend business operations.
 */
export type ServiceResult<T> =
  | { success: true; data: T; error?: never; statusCode?: number }
  | { success: false; error: string; data?: never; statusCode?: number; code?: string };

export function ok<T>(data: T, statusCode = 200): ServiceResult<T> {
  return { success: true, data, statusCode };
}

export function fail<T = never>(error: string, statusCode = 400, code?: string): ServiceResult<T> {
  return { success: false, error, statusCode, code };
}
