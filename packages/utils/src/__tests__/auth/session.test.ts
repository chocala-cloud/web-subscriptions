import { describe, expect, it } from 'vitest';
import { needsLogin } from '../../auth/session';

const jar =
  (...names: string[]) =>
  (name: string) =>
    names.includes(name);

describe('needsLogin', () => {
  it('asks for login when there is no session cookie', () => {
    expect(needsLogin({ protocol: 'https:', hasCookie: jar(), mock: false })).toBe(true);
  });

  it('accepts __Host-avl-session over HTTPS', () => {
    expect(
      needsLogin({ protocol: 'https:', hasCookie: jar('__Host-avl-session'), mock: false })
    ).toBe(false);
  });

  it('ignores a plain avl-session cookie over HTTPS', () => {
    expect(needsLogin({ protocol: 'https:', hasCookie: jar('avl-session'), mock: false })).toBe(
      true
    );
  });

  it('accepts avl-session over plain HTTP (local)', () => {
    expect(needsLogin({ protocol: 'http:', hasCookie: jar('avl-session'), mock: false })).toBe(
      false
    );
  });

  it('uses the configured cookie prefix', () => {
    expect(
      needsLogin({
        protocol: 'https:',
        hasCookie: jar('__Host-x-session'),
        prefix: 'x-',
        mock: false,
      })
    ).toBe(false);
  });

  it('lets every request through in mock mode', () => {
    expect(needsLogin({ protocol: 'https:', hasCookie: jar(), mock: true })).toBe(false);
  });
});
