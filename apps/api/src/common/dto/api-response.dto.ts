export interface ApiResponseDto<T> {
  success: true;
  data: T;
  traceId?: string;
}

export interface ApiErrorResponseDto {
  success: false;
  error: ApiErrorDto;
  traceId?: string;
}

export interface ApiErrorDto {
  code: string;
  message: string;
  details?: unknown;
}

export function ok<T>(data: T, traceId?: string): ApiResponseDto<T> {
  return traceId ? { success: true, data, traceId } : { success: true, data };
}
