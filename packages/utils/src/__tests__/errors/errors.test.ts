import { describe, expect, it } from 'vitest';
import {
  AppError,
  BackendServiceError,
  ConfigurationError,
  isAppError,
  isBackendErrorPayload,
} from '../../errors/app-error';
import { ErrorMapper, errorMapper } from '../../errors/error-mapper';

describe('AppError hierarchy', () => {
  it('keeps prototype chain for subclasses', () => {
    const error = new BackendServiceError('boom', { code: 'PLAN_NOT_FOUND' }, 404);

    expect(error).toBeInstanceOf(BackendServiceError);
    expect(error).toBeInstanceOf(AppError);
    expect(error.code).toBe('PLAN_NOT_FOUND');
    expect(error.statusCode).toBe(404);
    expect(isAppError(error)).toBe(true);
  });

  it('uses defaults', () => {
    expect(new AppError('x').code).toBe('APP_ERROR');
    expect(new BackendServiceError('x').code).toBe('BACKEND_ERROR');
    expect(new BackendServiceError('x').cause).toBeUndefined();
    expect(new ConfigurationError('x').issues).toEqual([]);
  });

  it('keeps the cause of a backend failure', () => {
    const cause = new Error('socket hang up');

    expect(new BackendServiceError('x', undefined, 503, { cause }).cause).toBe(cause);
  });

  it('detects backend payloads', () => {
    expect(isBackendErrorPayload({ code: 'X' })).toBe(true);
    expect(isBackendErrorPayload('X')).toBe(false);
    expect(isBackendErrorPayload(null)).toBe(false);
  });
});

describe('ErrorMapper', () => {
  const mapper = new ErrorMapper({
    messages: { PLAN_NOT_FOUND: 'Plan not found.' },
    fallbackMessage: 'Oops',
  });

  it('maps known codes from errors and payloads', () => {
    expect(mapper.mapToUserMessage(new AppError('x', 'PLAN_NOT_FOUND'))).toBe('Plan not found.');
    expect(mapper.mapToUserMessage({ code: 'PLAN_NOT_FOUND' })).toBe('Plan not found.');
  });

  it('returns service unavailable for gateway errors', () => {
    expect(mapper.mapToUserMessage(new AppError('x', 'UPSTREAM', 503))).toMatch(/unavailable/);
  });

  it('falls back for unknown errors', () => {
    expect(mapper.mapToUserMessage(new Error('secret detail'))).toBe('Oops');
    expect(mapper.extractErrorCode({ message: 'no code' })).toBeNull();
    expect(errorMapper.mapToUserMessage(undefined)).toMatch(/unexpected/);
  });
});
