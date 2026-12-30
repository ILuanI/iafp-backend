import { ConflictException } from '@nestjs/common';
import { rethrowPgConflict } from './pg-errors.js';

describe('rethrowPgConflict', () => {
  it('maps 23505 to ConflictException when unique message is provided', () => {
    expect(() =>
      rethrowPgConflict({ code: '23505' }, { unique: 'Already exists' }),
    ).toThrow(new ConflictException('Already exists'));
  });

  it('maps 23503 to ConflictException when foreignKey message is provided', () => {
    expect(() =>
      rethrowPgConflict({ code: '23503' }, { foreignKey: 'Still referenced' }),
    ).toThrow(new ConflictException('Still referenced'));
  });

  it('rethrows unrelated errors unchanged', () => {
    const error = new Error('boom');
    expect(() => rethrowPgConflict(error, { unique: 'dup' })).toThrow(error);
  });
});
