const VALID_NODE_ENVS = new Set(['development', 'test', 'production']);

function parseBooleanFlag(
  values: Record<string, unknown>,
  key: string,
): boolean | undefined {
  const raw = values[key];
  if (raw === undefined || raw === '') return undefined;
  if (raw === 'true') return true;
  if (raw === 'false') return false;
  throw new Error(`${key} must be "true" or "false".`);
}

export function validateEnvironment(values: Record<string, unknown>) {
  const required = ['DATABASE_URL', 'SESSION_SECRET', 'CORS_ORIGINS'];
  for (const key of required) {
    if (typeof values[key] !== 'string' || !String(values[key]).trim())
      throw new Error(`${key} is required.`);
  }
  if (!String(values.DATABASE_URL).startsWith('postgres'))
    throw new Error('DATABASE_URL must point to PostgreSQL.');
  if (String(values.SESSION_SECRET).length < 32)
    throw new Error('SESSION_SECRET must contain at least 32 characters.');

  const origins = String(values.CORS_ORIGINS)
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  if (!origins.length || origins.includes('*'))
    throw new Error('CORS_ORIGINS must contain explicit allowed origins.');

  const nodeEnv =
    typeof values.NODE_ENV === 'string' && values.NODE_ENV.trim()
      ? values.NODE_ENV.trim()
      : 'development';
  if (!VALID_NODE_ENVS.has(nodeEnv))
    throw new Error('NODE_ENV must be development, test, or production.');

  if (values.PORT !== undefined && values.PORT !== '') {
    const port = Number(values.PORT);
    if (!Number.isInteger(port) || port < 1 || port > 65535)
      throw new Error('PORT must be an integer between 1 and 65535.');
  }

  const cookieSecure = parseBooleanFlag(values, 'COOKIE_SECURE');
  if (nodeEnv === 'production' && cookieSecure === false)
    throw new Error('COOKIE_SECURE must be true in production.');

  parseBooleanFlag(values, 'SWAGGER_ENABLED');

  if (values.TRUST_PROXY !== undefined && values.TRUST_PROXY !== '') {
    if (typeof values.TRUST_PROXY !== 'string')
      throw new Error(
        'TRUST_PROXY must be "true", "false", or a non-negative integer.',
      );
    const trustProxy = values.TRUST_PROXY.trim();
    const isBool = trustProxy === 'true' || trustProxy === 'false';
    const isHopCount = /^\d+$/.test(trustProxy);
    if (!isBool && !isHopCount)
      throw new Error(
        'TRUST_PROXY must be "true", "false", or a non-negative integer.',
      );
  }

  return values;
}
