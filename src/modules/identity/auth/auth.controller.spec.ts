import { describe, expect, it, vi } from 'vitest';
import { ConfigService } from '@nestjs/config';
import { UnauthorizedException } from '@nestjs/common';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';

describe('AuthController', () => {
  const controller = new AuthController(
    { csrfToken: vi.fn() } as unknown as AuthService,
    {} as ConfigService,
  );

  it('returns the current user in the shape expected by the frontend', () => {
    const user = {
      id: 7,
      firstName: 'Ada',
      lastName: 'Lovelace',
      email: 'ada@example.test',
      role: { name: 'admin' },
    };

    expect(controller.me({ user } as never)).toEqual({
      user: {
        id: 7,
        firstName: 'Ada',
        lastName: 'Lovelace',
        email: 'ada@example.test',
        role: 'admin',
      },
    });
  });

  it('rejects calls without an authenticated session user', () => {
    expect(() => controller.me({} as never)).toThrow(UnauthorizedException);
  });
});
