import {
  CanActivate,
  ExecutionContext,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { Request } from 'express';
import { ROLE_NAMES } from '../decorators/roles.decorator.js';
import { IS_PUBLIC } from '../decorators/public.decorator.js';
import { UsersService } from '../../modules/identity/users.service.js';

type SessionRequest = Request & {
  user?: { id: number; role: { name: string }; isActive: boolean };
};

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly users: UsersService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<SessionRequest>();
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(
      ROLE_NAMES,
      [context.getHandler(), context.getClass()],
    );
    const isPublic = this.reflector.getAllAndOverride<boolean>(IS_PUBLIC, [
      context.getHandler(),
      context.getClass(),
    ]);
    const userId = request.session?.userId;
    if (userId) {
      const user = await this.users.findSessionUser(userId);
      if (user?.isActive) request.user = user;
    }
    if (isPublic) return true;
    if (requiredRoles) {
      if (!request.user)
        throw new UnauthorizedException('Authentication required');
      if (!requiredRoles.includes(request.user.role.name))
        throw new ForbiddenException('Insufficient permissions');
      return true;
    }
    if (request.method !== 'GET' && request.method !== 'HEAD' && !request.user)
      throw new UnauthorizedException('Authentication required');
    return true;
  }
}
