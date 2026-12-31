import {
  Body,
  Controller,
  Get,
  HttpCode,
  Post,
  Req,
  Res,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiOperation, ApiSecurity, ApiTags } from '@nestjs/swagger';
import { ConfigService } from '@nestjs/config';
import { Throttle } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import { Public } from '../../../common/decorators/public.decorator.js';
import { Roles } from '../../../common/decorators/roles.decorator.js';
import { LoginDto } from '../dto/login.dto.js';
import { AuthService } from './auth.service.js';
import { ApiMutationSecurity } from '../../../common/decorators/api-mutation-security.decorator.js';

type AuthRequest = Request & {
  user?: {
    id: number;
    firstName: string;
    lastName: string;
    email: string;
    role: { name: string };
  };
  session: Request['session'] & { userId?: number; csrfToken?: string };
};

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly config: ConfigService,
  ) {}
  @Get('csrf') @Public() csrf(@Req() request: AuthRequest) {
    const token = this.auth.csrfToken();
    request.session.csrfToken = token;
    return { csrfToken: token };
  }
  @Post('login')
  @ApiSecurity('csrfToken')
  @ApiOperation({
    description:
      'First call GET /api/v1/auth/csrf. Copy csrfToken into Authorize, then execute login. After login, fetch and authorize a fresh token because the session id rotates.',
  })
  @Public()
  @HttpCode(200)
  @Throttle({ default: { limit: 5, ttl: 60_000 } })
  async login(@Body() dto: LoginDto, @Req() request: AuthRequest) {
    const user = await this.auth.login(dto.email, dto.password);
    await new Promise<void>((resolve, reject) =>
      request.session.regenerate((error) =>
        error ? reject(error) : resolve(),
      ),
    );
    request.session.userId = user.id;
    return new Promise((resolve, reject) =>
      request.session.save((error) =>
        error ? reject(error) : resolve({ user }),
      ),
    );
  }
  @Get('me')
  @Roles('admin', 'editor')
  @ApiOperation({
    summary: 'Return the authenticated user for the current session',
  })
  me(@Req() request: AuthRequest) {
    const user = request.user;
    if (!user) throw new UnauthorizedException('Authentication required');
    return {
      user: {
        id: user.id,
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        role: user.role.name,
      },
    };
  }
  @Post('logout')
  @ApiMutationSecurity()
  @HttpCode(204)
  async logout(
    @Req() request: AuthRequest,
    @Res({ passthrough: true }) response: Response,
  ) {
    await new Promise<void>((resolve, reject) =>
      request.session.destroy((error) => (error ? reject(error) : resolve())),
    );
    response.clearCookie(this.config.get('SESSION_COOKIE_NAME', 'iafp.sid'), {
      httpOnly: true,
      secure: this.config.get('COOKIE_SECURE', 'true') === 'true',
      sameSite: 'strict',
    });
  }
}
