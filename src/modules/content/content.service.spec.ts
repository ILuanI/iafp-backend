import { ContentService } from './content.service.js';
import { MediaType } from './entities/media-file.entity.js';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { CreateNewsDto, UpdateMediaResourceDto } from './dto/content.dto.js';

function builder() {
  const qb = {
    leftJoinAndSelect: vi.fn().mockReturnThis(),
    innerJoinAndSelect: vi.fn().mockReturnThis(),
    where: vi.fn().mockReturnThis(),
    andWhere: vi.fn().mockReturnThis(),
    orderBy: vi.fn().mockReturnThis(),
    addOrderBy: vi.fn().mockReturnThis(),
    skip: vi.fn().mockReturnThis(),
    take: vi.fn().mockReturnThis(),
    getOne: vi.fn(),
    getManyAndCount: vi.fn().mockResolvedValue([[], 0]),
  };
  return qb;
}

describe('ContentService', () => {
  it('creates news, required detail and media metadata in one transaction', async () => {
    const newsRepo = {
      create: vi.fn((value) => value),
      save: vi.fn().mockResolvedValue({ id: 7 }),
    };
    const detailRepo = {
      create: vi.fn((value) => value),
      save: vi.fn().mockResolvedValue({ id: 9 }),
    };
    const mediaRepo = {
      create: vi.fn((value) => value),
      save: vi.fn().mockResolvedValue([]),
    };
    const manager = {
      getRepository: vi.fn((entity) =>
        entity.name === 'News'
          ? newsRepo
          : entity.name === 'NewsDetail'
            ? detailRepo
            : mediaRepo,
      ),
    };
    const transaction = vi.fn(async (work) => work(manager));
    const qb = builder();
    qb.getOne.mockResolvedValue({ id: 7, detail: { id: 9 } });
    const news = { createQueryBuilder: vi.fn(() => qb) };
    const service = new ContentService(
      { transaction } as never,
      news as never,
      {} as never,
      {} as never,
    );

    await service.createNews({
      title: 'A',
      slug: 'a',
      summary: 'Summary',
      isPublished: true,
      detail: {
        content: 'Body',
        mediaFiles: [
          {
            type: MediaType.Image,
            url: 'https://example.test/image.jpg',
            sortOrder: 0,
          },
        ],
      },
    });

    expect(transaction).toHaveBeenCalledOnce();
    expect(newsRepo.save).toHaveBeenCalledOnce();
    expect(detailRepo.save).toHaveBeenCalledWith(
      expect.objectContaining({ newsId: 7, content: 'Body' }),
    );
    expect(mediaRepo.save).toHaveBeenCalledWith([
      expect.objectContaining({
        newsDetailId: 9,
        url: 'https://example.test/image.jpg',
      }),
    ]);
  });

  it('filters unpublished news from anonymous lists', async () => {
    const qb = builder();
    const news = { createQueryBuilder: vi.fn(() => qb) };
    const service = new ContentService(
      {} as never,
      news as never,
      {} as never,
      {} as never,
    );
    await service.listNews({ page: 1, limit: 20, order: 'DESC' });
    expect(qb.andWhere).toHaveBeenCalledWith('news.isPublished = true');
    expect(qb.leftJoinAndSelect).not.toHaveBeenCalledWith(
      'detail.mediaFiles',
      'media',
    );
  });

  it('orders mediaFiles by sortOrder in getNews', async () => {
    const qb = builder();
    qb.getOne.mockResolvedValue({ id: 7 });
    const news = { createQueryBuilder: vi.fn(() => qb) };
    const service = new ContentService(
      {} as never,
      news as never,
      {} as never,
      {} as never,
    );
    await service.getNews(7);
    expect(qb.orderBy).toHaveBeenCalledWith('media.sortOrder', 'ASC');
    expect(qb.addOrderBy).toHaveBeenCalledWith('media.id', 'ASC');
  });

  it('includes unpublished news for an editor', async () => {
    const qb = builder();
    const news = { createQueryBuilder: vi.fn(() => qb) };
    const service = new ContentService(
      {} as never,
      news as never,
      {} as never,
      {} as never,
    );
    await service.listNews(
      { page: 1, limit: 20, order: 'DESC' },
      { role: { name: 'editor' } },
    );
    expect(qb.andWhere).not.toHaveBeenCalledWith('news.isPublished = true');
  });

  it('requires detail content when validating a news creation body', async () => {
    const body = plainToInstance(CreateNewsDto, {
      title: 'A',
      slug: 'a',
      summary: 'Summary',
    });
    const errors = await validate(body);
    expect(errors.map((error) => error.property)).toContain('detail');
  });

  it('validates media URLs strictly and rejects non-http protocols', async () => {
    const invalid = plainToInstance(UpdateMediaResourceDto, {
      url: 'javascript:alert(1)',
    });
    const invalidErrors = await validate(invalid);
    expect(invalidErrors.map((error) => error.property)).toContain('url');

    const validLocal = plainToInstance(UpdateMediaResourceDto, {
      url: 'http://localhost:3000/image.png',
    });
    expect(await validate(validLocal)).toHaveLength(0);
  });

  it('rejects unknown fields on UpdateMediaResourceDto with whitelist', async () => {
    const body = plainToInstance(UpdateMediaResourceDto, {
      newsDetailId: 99,
      sortOrder: 2,
    });
    const errors = await validate(body, {
      whitelist: true,
      forbidNonWhitelisted: true,
    });
    expect(errors.map((error) => error.property)).toContain('newsDetailId');
  });

  it('updates only explicit fields in updateMedia', async () => {
    const media = {
      findOneBy: vi.fn().mockResolvedValue({ id: 5 }),
      update: vi.fn().mockResolvedValue({}),
      findOneByOrFail: vi.fn().mockResolvedValue({ id: 5, sortOrder: 3 }),
    };
    const service = new ContentService(
      {} as never,
      {} as never,
      {} as never,
      media as never,
    );
    await service.updateMedia(5, { sortOrder: 3 });
    expect(media.update).toHaveBeenCalledWith(5, { sortOrder: 3 });
  });
});
