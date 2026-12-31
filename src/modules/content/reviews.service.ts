import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  canReviewDrafts,
  type RequestActor,
} from '../../common/auth/editorial-access.js';
import { ListQueryDto } from '../../common/dto/list-query.dto.js';
import { listPage } from '../../common/query.js';
import { Review } from './entities/review.entity.js';
import { CreateReviewDto, UpdateReviewDto } from './dto/content.dto.js';

@Injectable()
export class ReviewsService {
  constructor(
    @InjectRepository(Review) private readonly reviews: Repository<Review>,
  ) {}

  list(query: ListQueryDto, actor?: RequestActor) {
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

  async get(id: number, actor?: RequestActor) {
    const review = await this.reviews.findOneBy({
      id,
      ...(canReviewDrafts(actor) ? {} : { isPublished: true }),
    });
    if (!review) throw new NotFoundException('Review not found');
    return review;
  }

  create(dto: CreateReviewDto) {
    return this.reviews.save(this.reviews.create(dto));
  }

  async update(id: number, dto: UpdateReviewDto) {
    await this.get(id, { role: { name: 'admin' } });
    await this.reviews.update(id, dto);
    return this.reviews.findOneByOrFail({ id });
  }

  async delete(id: number) {
    const result = await this.reviews.delete(id);
    if (!result.affected) throw new NotFoundException('Review not found');
    return { deleted: true };
  }
}
