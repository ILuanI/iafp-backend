import { CsrfGuard } from './csrf.guard.js';

describe('CsrfGuard', () => {
  const execute = (method: string, token?: string) => {
    const request = {
      method,
      session: { csrfToken: 'expected-token' },
      header: vi.fn().mockReturnValue(token),
    };
    const context = { switchToHttp: () => ({ getRequest: () => request }) };
    return new CsrfGuard().canActivate(context as never);
  };
  it('allows a mutation with the session CSRF token', () =>
    expect(execute('POST', 'expected-token')).toBe(true));
  it('rejects a mutation without a matching CSRF token', () =>
    expect(() => execute('POST', 'wrong')).toThrow('Invalid CSRF token'));
  it('does not require a token for safe GET requests', () =>
    expect(execute('GET')).toBe(true));
});
