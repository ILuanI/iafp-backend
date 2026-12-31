import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { AuthModule } from './modules/identity/auth/auth.module.js';
import { IdentityModule } from './modules/identity/identity.module.js';
import { InstitutionalModule } from './modules/institutional/institutional.module.js';
import { AcademicModule } from './modules/academic/academic.module.js';
import { ContentModule } from './modules/content/content.module.js';
import { EmploymentModule } from './modules/employment/employment.module.js';
import { UploadsModule } from './modules/uploads/uploads.module.js';
import { LeadsModule } from './modules/leads/leads.module.js';
import { AuthGuard } from './modules/identity/auth/auth.guard.js';
import { CsrfGuard } from './common/guards/csrf.guard.js';
import { entities } from './database/entities.js';
import { validateEnvironment } from './config/environment.js';
import { HealthController } from './health.controller.js';

@Module({
  imports: [
    ConfigModule.forRoot({
      envFilePath: ['.env.local', '.env'],
      isGlobal: true,
      validate: validateEnvironment,
    }),
    TypeOrmModule.forRootAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres' as const,
        url: config.getOrThrow<string>('DATABASE_URL'),
        entities,
        synchronize: false,
        migrationsRun: false,
        migrations: ['dist/database/migrations/*.js'],
      }),
    }),
    ThrottlerModule.forRoot([{ name: 'default', ttl: 60_000, limit: 120 }]),
    AuthModule,
    IdentityModule,
    InstitutionalModule,
    AcademicModule,
    ContentModule,
    EmploymentModule,
    UploadsModule,
    LeadsModule,
  ],
  controllers: [HealthController],
  providers: [
    { provide: APP_GUARD, useClass: AuthGuard },
    { provide: APP_GUARD, useClass: CsrfGuard },
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
