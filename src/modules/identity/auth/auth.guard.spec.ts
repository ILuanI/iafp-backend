import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { IS_PUBLIC } from '../../../common/decorators/public.decorator.js';
import { ROLE_NAMES } from '../../../common/decorators/roles.decorator.js';
import { AuthGuard } from './auth.guard.js';

describe('AuthGuard', () => {
  const createGuard = (options: {
    isPublic?: boolean;
    roles?: string[];
    sessionUser?: {
      id: number;
      role: { name: string };
      isActive: boolean;
    } | null;
  }) => {
    const reflector = {
      getAllAndOverride: vi.fn((key: string) => {
        if (key === IS_PUBLIC) return options.isPublic;
        if (key === ROLE_NAMES) return options.roles;
        return undefined;
      }),
    } as unknown as Reflector;
    const users = {
      findSessionUser: vi.fn().mockResolvedValue(options.sessionUser ?? null),
    };
    const guard = new AuthGuard(reflector, users as never);
    return { guard, users };
  };

  const run = async (
    guard: AuthGuard,
    method: string,
    userId?: number,
  ): Promise<{ allowed: boolean; request: Record<string, unknown> }> => {
    const request: Record<string, unknown> = {
      method,
      session: userId ? { userId } : {},
    };
    const context = {
      switchToHttp: () => ({ getRequest: () => request }),
      getHandler: () => ({}),
      getClass: () => ({}),
    };
    const allowed = await guard.canActivate(context as never);
    return { allowed, request };
  };

  it('allows anonymous requests on explicitly @Public() routes', async () => {
    const { guard } = createGuard({ isPublic: true });
    await expect(run(guard, 'GET')).resolves.toMatchObject({ allowed: true });
  });

  it('rejects anonymous GET requests without @Public() (fail-closed)', async () => {
    const { guard } = createGuard({});
    await expect(run(guard, 'GET')).rejects.toThrow(UnauthorizedException);
  });

  it('allows authenticated requests on routes without @Roles()', async () => {
    const { guard } = createGuard({
      sessionUser: { id: 1, role: { name: 'editor' }, isActive: true },
    });
    const result = await run(guard, 'POST', 1);
    expect(result.allowed).toBe(true);
    expect(result.request.user).toBeDefined();
  });

  it('ignores inactive session users and rejects protected routes', async () => {
    const { guard } = createGuard({
      sessionUser: { id: 2, role: { name: 'admin' }, isActive: false },
    });
    await expect(run(guard, 'GET', 2)).rejects.toThrow(UnauthorizedException);
  });

  it('rejects users without a required role with 403', async () => {
    const { guard } = createGuard({
      roles: ['admin'],
      sessionUser: { id: 3, role: { name: 'editor' }, isActive: true },
    });
    await expect(run(guard, 'DELETE', 3)).rejects.toThrow(ForbiddenException);
  });

  it('allows users matching a required role', async () => {
    const { guard } = createGuard({
      roles: ['admin', 'editor'],
      sessionUser: { id: 4, role: { name: 'editor' }, isActive: true },
    });
    await expect(run(guard, 'POST', 4)).resolves.toMatchObject({
      allowed: true,
    });
  });
});
