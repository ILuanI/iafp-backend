import { ConflictException } from '@nestjs/common';

export function isPgErrorCode(error: unknown, code: string): boolean {
  return (
    typeof error === 'object' &&
    error !== null &&
    'code' in error &&
    error.code === code
  );
}

export function rethrowPgConflict(
  error: unknown,
  messages: { unique?: string; foreignKey?: string },
): never {
  if (messages.unique && isPgErrorCode(error, '23505'))
    throw new ConflictException(messages.unique);
  if (messages.foreignKey && isPgErrorCode(error, '23503'))
    throw new ConflictException(messages.foreignKey);
  throw error;
}
