import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, Repository } from 'typeorm';
import { ListQueryDto } from '../../common/dto/list-query.dto.js';
import { listPage } from '../../common/query.js';
import { News } from './entities/news.entity.js';
import { NewsDetail } from './entities/news-detail.entity.js';
import { MediaFile } from './entities/media-file.entity.js';
import { Review } from './entities/review.entity.js';
import { MediaType } from './entities/media-file.entity.js';
import {
  CreateNewsDto,
  CreateNewsDetailResourceDto,
  CreateReviewDto,
  UpdateNewsDto,
  UpdateNewsDetailResourceDto,
  UpdateReviewDto,
} from './dto/content.dto.js';

type Actor = { role?: { name: string } } | undefined;
const canReviewDrafts = (actor: Actor) =>
  actor?.role?.name === 'admin' || actor?.role?.name === 'editor';

@Injectable()
export class ContentService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(News) private readonly news: Repository<News>,
    @InjectRepository(NewsDetail)
    private readonly details: Repository<NewsDetail>,
    @InjectRepository(MediaFile) private readonly media: Repository<MediaFile>,
    @InjectRepository(Review) private readonly reviews: Repository<Review>,
  ) {}

  async listNews(query: ListQueryDto, actor?: Actor) {
    const qb = this.news
      .createQueryBuilder('news')
      .leftJoinAndSelect('news.detail', 'detail')
      .leftJoinAndSelect('detail.mediaFiles', 'media');
    if (!canReviewDrafts(actor)) qb.andWhere('news.isPublished = true');
    if (query.search)
      qb.andWhere('(news.title ILIKE :search OR news.summary ILIKE :search)', {
        search: `%${query.search}%`,
      });
    return listPage(qb, query, 'news', 'publishedAt', [
      'id',
      'title',
      'slug',
      'publishedAt',
    ]);
  }
  async getNews(id: number, actor?: Actor) {
    const qb = this.news
      .createQueryBuilder('news')
      .leftJoinAndSelect('news.detail', 'detail')
      .leftJoinAndSelect('detail.mediaFiles', 'media')
      .where('news.id = :id', { id });
    if (!canReviewDrafts(actor)) qb.andWhere('news.isPublished = true');
    const news = await qb.getOne();
    if (!news) throw new NotFoundException('News not found');
    return news;
  }
  async createNews(dto: CreateNewsDto) {
    try {
      const id = await this.dataSource.transaction(async (manager) => {
        const newsRepo = manager.getRepository(News);
        const detailRepo = manager.getRepository(NewsDetail);
        const mediaRepo = manager.getRepository(MediaFile);
        const news = await newsRepo.save(
          newsRepo.create({
            title: dto.title,
            slug: dto.slug,
            summary: dto.summary,
            imageUrl: dto.imageUrl ?? null,
            publishedAt: dto.publishedAt ? new Date(dto.publishedAt) : null,
            isPublished: dto.isPublished,
          }),
        );
        const detail = await detailRepo.save(
          detailRepo.create({ newsId: news.id, content: dto.detail.content }),
        );
        if (dto.detail.mediaFiles?.length)
          await mediaRepo.save(
            dto.detail.mediaFiles.map((file) =>
              mediaRepo.create({
                newsDetailId: detail.id,
                type: file.type,
                url: file.url,
                description: file.description,
                sortOrder: file.sortOrder,
              }),
            ),
          );
        return news.id;
      });
      return this.getNews(id, { role: { name: 'admin' } });
    } catch (error) {
      this.mapUnique(error, 'News slug already exists');
    }
  }
  async updateNews(id: number, dto: UpdateNewsDto) {
    try {
      await this.dataSource.transaction(async (manager) => {
        const newsRepo = manager.getRepository(News);
        const detailRepo = manager.getRepository(NewsDetail);
        const mediaRepo = manager.getRepository(MediaFile);
        const news = await newsRepo.findOneBy({ id });
        if (!news) throw new NotFoundException('News not found');
        const { detail } = dto;
        const changes: Partial<News> = {};
        if (dto.title !== undefined) changes.title = dto.title;
        if (dto.slug !== undefined) changes.slug = dto.slug;
        if (dto.summary !== undefined) changes.summary = dto.summary;
        if (dto.imageUrl !== undefined) changes.imageUrl = dto.imageUrl;
        if (dto.publishedAt !== undefined)
          changes.publishedAt =
            dto.publishedAt === null ? null : new Date(dto.publishedAt);
        if (dto.isPublished !== undefined)
          changes.isPublished = dto.isPublished;
        await newsRepo.update(id, changes);
        if (detail) {
          const current = await detailRepo.findOneBy({ newsId: id });
          if (!current) throw new NotFoundException('News detail not found');
          if (detail.content !== undefined)
            await detailRepo.update(current.id, { content: detail.content });
          if (detail.mediaFiles !== undefined) {
            await mediaRepo.delete({ newsDetailId: current.id });
            if (detail.mediaFiles.length)
              await mediaRepo.save(
                detail.mediaFiles.map((file) =>
                  mediaRepo.create({
                    newsDetailId: current.id,
                    type: file.type,
                    url: file.url,
                    description: file.description,
                    sortOrder: file.sortOrder,
                  }),
                ),
              );
          }
        }
      });
      return this.getNews(id, { role: { name: 'admin' } });
    } catch (error) {
      this.mapUnique(error, 'News slug already exists');
    }
  }
  async deleteNews(id: number) {
    const result = await this.news.delete(id);
    if (!result.affected) throw new NotFoundException('News not found');
    return { deleted: true };
  }

  async listDetails(query: ListQueryDto, actor?: Actor) {
    const qb = this.details
      .createQueryBuilder('detail')
      .innerJoinAndSelect('detail.news', 'news')
      .leftJoinAndSelect('detail.mediaFiles', 'media');
    if (!canReviewDrafts(actor)) qb.andWhere('news.isPublished = true');
    if (query.search)
      qb.andWhere(
        '(news.title ILIKE :search OR detail.content ILIKE :search)',
        { search: `%${query.search}%` },
      );
    return listPage(qb, query, 'detail', 'id', ['id', 'newsId']);
  }
  async getDetail(id: number, actor?: Actor) {
    const qb = this.details
      .createQueryBuilder('detail')
      .innerJoinAndSelect('detail.news', 'news')
      .leftJoinAndSelect('detail.mediaFiles', 'media')
      .where('detail.id = :id', { id });
    if (!canReviewDrafts(actor)) qb.andWhere('news.isPublished = true');
    const detail = await qb.getOne();
    if (!detail) throw new NotFoundException('News detail not found');
    return detail;
  }
  async createDetail(dto: CreateNewsDetailResourceDto) {
    if (!(await this.news.existsBy({ id: dto.newsId })))
      throw new NotFoundException('News not found');
    try {
      return await this.details.save(this.details.create(dto));
    } catch (error) {
      this.mapUnique(error, 'This news already has a detail');
    }
  }
  async updateDetail(id: number, dto: UpdateNewsDetailResourceDto) {
    await this.requireDetail(id);
    await this.details.update(id, dto);
    return this.getDetail(id, { role: { name: 'admin' } });
  }
  async deleteDetail(id: number) {
    const detail = await this.details.findOneBy({ id });
    if (!detail) throw new NotFoundException('News detail not found');
    await this.news.delete(detail.newsId);
    return { deleted: true, newsDeleted: true };
  }

  async listMedia(query: ListQueryDto, actor?: Actor) {
    const qb = this.media
      .createQueryBuilder('media')
      .innerJoinAndSelect('media.newsDetail', 'detail')
      .innerJoinAndSelect('detail.news', 'news');
    if (!canReviewDrafts(actor)) qb.andWhere('news.isPublished = true');
    if (query.search)
      qb.andWhere(
        '(media.description ILIKE :search OR news.title ILIKE :search)',
        { search: `%${query.search}%` },
      );
    return listPage(qb, query, 'media', 'sortOrder', [
      'id',
      'sortOrder',
      'type',
    ]);
  }
  async getMedia(id: number, actor?: Actor) {
    const qb = this.media
      .createQueryBuilder('media')
      .innerJoinAndSelect('media.newsDetail', 'detail')
      .innerJoinAndSelect('detail.news', 'news')
      .where('media.id = :id', { id });
    if (!canReviewDrafts(actor)) qb.andWhere('news.isPublished = true');
    const media = await qb.getOne();
    if (!media) throw new NotFoundException('Media file not found');
    return media;
  }
  async createMedia(dto: {
    newsDetailId: number;
    type: MediaType;
    url: string;
    description?: string;
    sortOrder?: number;
  }) {
    await this.requireDetail(dto.newsDetailId);
    return this.media.save(this.media.create(dto));
  }
  async updateMedia(id: number, dto: Partial<MediaFile>) {
    const media = await this.media.findOneBy({ id });
    if (!media) throw new NotFoundException('Media file not found');
    await this.media.update(id, dto);
    return this.media.findOneByOrFail({ id });
  }
  async deleteMedia(id: number) {
    const result = await this.media.delete(id);
    if (!result.affected) throw new NotFoundException('Media file not found');
    return { deleted: true };
  }

  async listReviews(query: ListQueryDto, actor?: Actor) {
    const qb = this.reviews.createQueryBuilder('review');
    if (!canReviewDrafts(actor)) qb.andWhere('review.isPublished = true');
    if (query.search)
      qb.andWhere(
        '(review.author ILIKE :search OR review.comment ILIKE :search)',
        { search: `%${query.search}%` },
      );
    return listPage(qb, query, 'review', 'createdAt', [
      'id',
      'author',
      'createdAt',
    ]);
  }
  async getReview(id: number, actor?: Actor) {
    const review = await this.reviews.findOneBy({
      id,
      ...(canReviewDrafts(actor) ? {} : { isPublished: true }),
    });
    if (!review) throw new NotFoundException('Review not found');
    return review;
  }
  createReview(dto: CreateReviewDto) {
    return this.reviews.save(this.reviews.create(dto));
  }
  async updateReview(id: number, dto: UpdateReviewDto) {
    await this.getReview(id, { role: { name: 'admin' } });
    await this.reviews.update(id, dto);
    return this.reviews.findOneByOrFail({ id });
  }
  async deleteReview(id: number) {
    const result = await this.reviews.delete(id);
    if (!result.affected) throw new NotFoundException('Review not found');
    return { deleted: true };
  }

  private async requireDetail(id: number) {
    const detail = await this.details.findOneBy({ id });
    if (!detail) throw new NotFoundException('News detail not found');
    return detail;
  }
  private mapUnique(error: unknown, message: string): never {
    if (
      error &&
      typeof error === 'object' &&
      'code' in error &&
      error.code === '23505'
    )
      throw new ConflictException(message);
    throw error;
  }
}
