import { isAppError, isBackendErrorPayload } from './app-error';

export interface IErrorMapper {
  mapToUserMessage(error: unknown): string;
  extractErrorCode(error: unknown): string | null;
}

export interface ErrorMapperOptions {
  messages?: Record<string, string>;
  fallbackMessage?: string;
}

const DEFAULT_FALLBACK = 'An unexpected error occurred. Please try again.';
const SERVICE_UNAVAILABLE = 'Service unavailable. Please try again later.';

export class ErrorMapper implements IErrorMapper {
  private readonly messages: Record<string, string>;
  private readonly fallbackMessage: string;

  constructor({ messages = {}, fallbackMessage = DEFAULT_FALLBACK }: ErrorMapperOptions = {}) {
    this.messages = messages;
    this.fallbackMessage = fallbackMessage;
  }

  mapToUserMessage(error: unknown): string {
    const code = this.extractErrorCode(error);

    if (code && this.messages[code]) {
      return this.messages[code];
    }

    if (isAppError(error) && error.statusCode >= 502 && error.statusCode <= 504) {
      return SERVICE_UNAVAILABLE;
    }

    return this.fallbackMessage;
  }

  extractErrorCode(error: unknown): string | null {
    if (isAppError(error)) return error.code;
    if (isBackendErrorPayload(error)) return error.code ?? null;
    return null;
  }
}

export const errorMapper = new ErrorMapper();
