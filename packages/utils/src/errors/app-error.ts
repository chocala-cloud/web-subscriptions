export interface BackendErrorPayload {
  code?: string;
  message?: string;
  details?: Array<{ name: string; reason: string }>;
}

export class AppError extends Error {
  constructor(
    message: string,
    public readonly code: string = 'APP_ERROR',
    public readonly statusCode: number = 500,
    options?: ErrorOptions
  ) {
    super(message, options);
    this.name = 'AppError';
  }
}

export class ConfigurationError extends AppError {
  constructor(
    message: string,
    public readonly issues: string[] = []
  ) {
    super(message, 'CONFIGURATION_ERROR', 500);
    this.name = 'ConfigurationError';
  }
}

export class BackendServiceError extends AppError {
  constructor(
    message: string,
    public readonly backendError?: BackendErrorPayload,
    statusCode = 500,
    options?: ErrorOptions
  ) {
    super(message, backendError?.code ?? 'BACKEND_ERROR', statusCode, options);
    this.name = 'BackendServiceError';
  }
}

export function isAppError(error: unknown): error is AppError {
  return error instanceof AppError;
}

export function isBackendErrorPayload(error: unknown): error is BackendErrorPayload {
  return typeof error === 'object' && error !== null && ('code' in error || 'message' in error);
}
