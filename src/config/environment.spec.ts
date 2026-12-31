import { validateEnvironment } from './environment.js';

const validEnv = {
  NODE_ENV: 'development',
  PORT: '3001',
  DATABASE_URL: 'postgresql://user:pass@localhost:5432/iafp',
  SESSION_SECRET: 'a'.repeat(32),
  CORS_ORIGINS: 'http://localhost:3000',
  COOKIE_SECURE: 'false',
};

describe('validateEnvironment', () => {
  it('accepts a valid configuration', () => {
    expect(validateEnvironment(validEnv)).toEqual(validEnv);
  });

  it('rejects missing required variables', () => {
    expect(() =>
      validateEnvironment({ ...validEnv, SESSION_SECRET: '' }),
    ).toThrow('SESSION_SECRET is required.');
  });

  it('rejects invalid PORT values', () => {
    expect(() => validateEnvironment({ ...validEnv, PORT: 'abc' })).toThrow(
      'PORT must be an integer between 1 and 65535.',
    );
    expect(() => validateEnvironment({ ...validEnv, PORT: '70000' })).toThrow(
      'PORT must be an integer between 1 and 65535.',
    );
  });

  it('rejects non-boolean COOKIE_SECURE values', () => {
    expect(() =>
      validateEnvironment({ ...validEnv, COOKIE_SECURE: 'yes' }),
    ).toThrow('COOKIE_SECURE must be "true" or "false".');
  });

  it('rejects COOKIE_SECURE=false in production', () => {
    expect(() =>
      validateEnvironment({
        ...validEnv,
        NODE_ENV: 'production',
        COOKIE_SECURE: 'false',
      }),
    ).toThrow('COOKIE_SECURE must be true in production.');
  });

  it('rejects invalid TRUST_PROXY values', () => {
    expect(() =>
      validateEnvironment({ ...validEnv, TRUST_PROXY: 'invalid' }),
    ).toThrow(
      'TRUST_PROXY must be "true", "false", or a non-negative integer.',
    );
  });

  it('accepts numeric hop count for TRUST_PROXY', () => {
    expect(
      validateEnvironment({ ...validEnv, TRUST_PROXY: '1' }),
    ).toMatchObject({ TRUST_PROXY: '1' });
  });
});
