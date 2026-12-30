import { Injectable, UnauthorizedException } from '@nestjs/common';
import * as argon2 from 'argon2';
import { randomBytes } from 'node:crypto';
import { UsersService } from '../users.service.js';

@Injectable()
export class AuthService {
  private readonly dummyHash = argon2.hash(randomBytes(32), {
    type: argon2.argon2id,
  });
  constructor(private readonly users: UsersService) {}
  async login(email: string, password: string) {
    const user = await this.users.findCredentials(email);
    const valid = await argon2
      .verify(user?.passwordHash ?? (await this.dummyHash), password)
      .catch(() => false);
    if (!user || !user.isActive || !valid)
      throw new UnauthorizedException('Invalid email or password');
    await this.users.updateLastLogin(user.id);
    return {
      id: user.id,
      firstName: user.firstName,
      lastName: user.lastName,
      email: user.email,
      role: user.role.name,
    };
  }
  csrfToken() {
    return randomBytes(32).toString('hex');
  }
}
