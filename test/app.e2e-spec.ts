import { ValidationPipe, type INestApplication } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { Test } from '@nestjs/testing';
import type { NextFunction, Request, Response } from 'express';
import request from 'supertest';
import { CsrfGuard } from '../src/common/guards/csrf.guard.js';
import { HealthController } from '../src/health.controller.js';
import { AcademicController } from '../src/modules/academic/academic.controller.js';
import { AcademicService } from '../src/modules/academic/academic.service.js';
import { ContentController } from '../src/modules/content/content.controller.js';
import { ContentService } from '../src/modules/content/content.service.js';
import { AuthGuard } from '../src/modules/identity/auth/auth.guard.js';
import { UsersController } from '../src/modules/identity/users.controller.js';
import { UsersService } from '../src/modules/identity/users.service.js';

const testUsers = new Map([
  [
    1,
    {
      id: 1,
      firstName: 'Ada',
      lastName: 'Admin',
      email: 'ada@example.test',
      isActive: true,
      role: { id: 1, name: 'admin' },
    },
  ],
  [
    2,
    {
      id: 2,
      firstName: 'Edu',
      lastName: 'Editor',
      email: 'edu@example.test',
      isActive: true,
      role: { id: 2, name: 'editor' },
    },
  ],
]);

describe('IAFP Backend HTTP (e2e)', () => {
  let app: INestApplication;

  const academicService = {
    listAreas: vi
      .fn()
      .mockResolvedValue({
        items: [],
        pagination: { page: 1, limit: 20, total: 0, pages: 0 },
      }),
    listPrograms: vi
      .fn()
      .mockResolvedValue({
        items: [],
        pagination: { page: 1, limit: 20, total: 0, pages: 0 },
      }),
  };

  const contentService = {
    updateMedia: vi
      .fn()
      .mockImplementation((id: number, dto: Record<string, unknown>) => ({
        id,
        ...dto,
      })),
  };

  const usersService = {
    findSessionUser: vi.fn((id: number) =>
      Promise.resolve(testUsers.get(id) ?? null),
    ),
    list: vi
      .fn()
      .mockResolvedValue({
        items: [],
        pagination: { page: 1, limit: 20, total: 0, pages: 0 },
      }),
  };

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      controllers: [
        HealthController,
        AcademicController,
        ContentController,
        UsersController,
      ],
      providers: [
        { provide: AcademicService, useValue: academicService },
        { provide: ContentService, useValue: contentService },
        { provide: UsersService, useValue: usersService },
        { provide: APP_GUARD, useClass: AuthGuard },
        { provide: APP_GUARD, useClass: CsrfGuard },
      ],
    }).compile();

    app = moduleRef.createNestApplication();
    app.use(
      (
        req: Request & { session?: Record<string, unknown> },
        _res: Response,
        next: NextFunction,
      ) => {
        const userIdHeader = req.header('x-test-user-id');
        req.session = {
          userId: userIdHeader ? Number(userIdHeader) : undefined,
          csrfToken: req.header('x-test-session-csrf'),
        };
        next();
      },
    );
    app.setGlobalPrefix('api/v1');
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: true,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/v1/health is public and returns ok', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/health');
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ status: 'ok' });
  });

  it('GET /api/v1/areas is publicly accessible', async () => {
    const res = await request(app.getHttpServer()).get('/api/v1/areas');
    expect(res.status).toBe(200);
    expect(academicService.listAreas).toHaveBeenCalled();
  });

  it('GET /api/v1/users enforces authentication and admin role', async () => {
    const anon = await request(app.getHttpServer()).get('/api/v1/users');
    expect(anon.status).toBe(401);

    const editor = await request(app.getHttpServer())
      .get('/api/v1/users')
      .set('x-test-user-id', '2');
    expect(editor.status).toBe(403);

    const admin = await request(app.getHttpServer())
      .get('/api/v1/users')
      .set('x-test-user-id', '1');
    expect(admin.status).toBe(200);
  });

  it('GET /api/v1/programs rejects non-numeric areaId with 400', async () => {
    const res = await request(app.getHttpServer()).get(
      '/api/v1/programs?areaId=abc',
    );
    expect(res.status).toBe(400);
  });

  it('PATCH /api/v1/media-files/:id requires CSRF token', async () => {
    const res = await request(app.getHttpServer())
      .patch('/api/v1/media-files/1')
      .set('x-test-user-id', '2')
      .set('x-test-session-csrf', 'expected-token')
      .send({ sortOrder: 2 });
    expect(res.status).toBe(403);
  });

  it('PATCH /api/v1/media-files/:id rejects newsDetailId (forbidNonWhitelisted)', async () => {
    const res = await request(app.getHttpServer())
      .patch('/api/v1/media-files/1')
      .set('x-test-user-id', '2')
      .set('x-test-session-csrf', 'expected-token')
      .set('x-csrf-token', 'expected-token')
      .send({ newsDetailId: 99, sortOrder: 2 });
    expect(res.status).toBe(400);
  });

  it('PATCH /api/v1/media-files/:id rejects non-http URLs', async () => {
    const res = await request(app.getHttpServer())
      .patch('/api/v1/media-files/1')
      .set('x-test-user-id', '2')
      .set('x-test-session-csrf', 'expected-token')
      .set('x-csrf-token', 'expected-token')
      .send({ url: 'javascript:alert(1)' });
    expect(res.status).toBe(400);
  });

  it('PATCH /api/v1/media-files/:id accepts valid payload with CSRF and editor role', async () => {
    const res = await request(app.getHttpServer())
      .patch('/api/v1/media-files/1')
      .set('x-test-user-id', '2')
      .set('x-test-session-csrf', 'expected-token')
      .set('x-csrf-token', 'expected-token')
      .send({ url: 'https://example.test/image.png', sortOrder: 3 });
    expect(res.status).toBe(200);
    expect(res.body).toEqual({
      id: 1,
      url: 'https://example.test/image.png',
      sortOrder: 3,
    });
  });
});
