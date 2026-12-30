export function validateEnvironment(values: Record<string, unknown>) {
  const required = ['DATABASE_URL', 'SESSION_SECRET', 'CORS_ORIGINS'];
  for (const key of required) {
    if (typeof values[key] !== 'string' || !String(values[key]).trim())
      throw new Error(`${key} is required.`);
  }
  if (String(values.DATABASE_URL).startsWith('postgres') === false)
    throw new Error('DATABASE_URL must point to PostgreSQL.');
  if (String(values.SESSION_SECRET).length < 32)
    throw new Error('SESSION_SECRET must contain at least 32 characters.');
  const origins = String(values.CORS_ORIGINS)
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  if (!origins.length || origins.includes('*'))
    throw new Error('CORS_ORIGINS must contain explicit allowed origins.');
  if (values.NODE_ENV === 'production' && values.COOKIE_SECURE === 'false')
    throw new Error('COOKIE_SECURE must be true in production.');
  return values;
}
