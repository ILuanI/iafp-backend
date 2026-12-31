import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import type { NestExpressApplication } from '@nestjs/platform-express';
import { ConfigService } from '@nestjs/config';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import type { NextFunction, Request, Response } from 'express';
import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
import { Pool } from 'pg';
import { AppModule } from './app.module.js';
import { resolveUploadDir } from './modules/uploads/uploads.config.js';

function securityHeaders(_req: Request, res: Response, next: NextFunction) {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'DENY');
  res.setHeader('Referrer-Policy', 'no-referrer');
  res.setHeader('X-DNS-Prefetch-Control', 'off');
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin');
  next();
}

function resolveTrustProxy(raw?: string): boolean | number {
  if (!raw || raw === 'false') return false;
  if (raw === 'true') return true;
  return Number(raw);
}

async function bootstrap() {
  const app = await NestFactory.create<NestExpressApplication>(AppModule);
  const config = app.get(ConfigService);
  const databaseUrl = config.getOrThrow<string>('DATABASE_URL');
  const sessionPool = new Pool({ connectionString: databaseUrl });
  const PgStore = connectPgSimple(session);

  app.enableShutdownHooks();
  const closeSessionPool = () => {
    void sessionPool.end().catch(() => undefined);
  };
  process.once('SIGTERM', closeSessionPool);
  process.once('SIGINT', closeSessionPool);
  const expressApp = app.getHttpAdapter().getInstance() as {
    set: (setting: string, value: unknown) => void;
    disable: (setting: string) => void;
  };
  expressApp.disable('x-powered-by');
  const trustProxy = resolveTrustProxy(config.get<string>('TRUST_PROXY'));
  if (trustProxy !== false) expressApp.set('trust proxy', trustProxy);

  app.use(securityHeaders);
  app.useStaticAssets(resolveUploadDir(config), {
    prefix: '/uploads/',
    index: false,
    dotfiles: 'deny',
  });
  app.setGlobalPrefix('api/v1');
  app.use(
    session({
      name: config.get('SESSION_COOKIE_NAME', 'iafp.sid'),
      secret: config.getOrThrow<string>('SESSION_SECRET'),
      store: new PgStore({
        pool: sessionPool,
        tableName: 'user_sessions',
        createTableIfMissing: true,
      }),
      resave: false,
      saveUninitialized: false,
      cookie: {
        httpOnly: true,
        secure: config.get('COOKIE_SECURE', 'true') === 'true',
        sameSite: 'strict',
        maxAge: 1000 * 60 * 60 * 8,
      },
    }),
  );
  const origins = config
    .getOrThrow<string>('CORS_ORIGINS')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);
  app.enableCors({
    origin: origins,
    credentials: true,
    allowedHeaders: ['Content-Type', 'X-CSRF-Token'],
    methods: ['GET', 'POST', 'PATCH', 'DELETE', 'OPTIONS'],
  });
  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      transform: true,
      forbidNonWhitelisted: true,
    }),
  );

  const nodeEnv = config.get<string>('NODE_ENV', 'development');
  const swaggerEnabled =
    config.get<string>('SWAGGER_ENABLED') === 'true' ||
    (nodeEnv !== 'production' &&
      config.get<string>('SWAGGER_ENABLED') !== 'false');
  if (swaggerEnabled) {
    const swaggerConfig = new DocumentBuilder()
      .setTitle('IAFP Institutional Portal API')
      .setDescription('REST API for the institutional information portal')
      .setVersion('1.0.0')
      .addApiKey(
        { type: 'apiKey', in: 'header', name: 'X-CSRF-Token' },
        'csrfToken',
      )
      .build();
    SwaggerModule.setup(
      'api/docs',
      app,
      SwaggerModule.createDocument(app, swaggerConfig),
    );
  }
  const port = Number(config.get<string>('PORT', '3000'));
  await app.listen(port);
}
await bootstrap();
