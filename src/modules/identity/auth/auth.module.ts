import { Module } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { IdentityModule } from '../identity.module.js';
import { AuthController } from './auth.controller.js';
import { AuthService } from './auth.service.js';

@Module({
  imports: [IdentityModule, ThrottlerModule],
  controllers: [AuthController],
  providers: [AuthService],
})
export class AuthModule {}
