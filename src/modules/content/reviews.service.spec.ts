import { NotFoundException } from '@nestjs/common';
import { ReviewsService } from './reviews.service.js';

function builder() {
  return {
    andWhere: vi.fn().mockReturnThis(),
    orderBy: vi.fn().mockReturnThis(),
    skip: vi.fn().mockReturnThis(),
    take: vi.fn().mockReturnThis(),
    getManyAndCount: vi.fn().mockResolvedValue([[], 0]),
  };
}

describe('ReviewsService', () => {
  it('filters unpublished reviews from anonymous lists', async () => {
    const qb = builder();
    const service = new ReviewsService({
      createQueryBuilder: vi.fn(() => qb),
    } as never);
    await service.list({ page: 1, limit: 20, order: 'DESC' });
    expect(qb.andWhere).toHaveBeenCalledWith('review.isPublished = true');
  });

  it('includes unpublished reviews for editors', async () => {
    const qb = builder();
    const service = new ReviewsService({
      createQueryBuilder: vi.fn(() => qb),
    } as never);
    await service.list(
      { page: 1, limit: 20, order: 'DESC' },
      { role: { name: 'editor' } },
    );
    expect(qb.andWhere).not.toHaveBeenCalledWith('review.isPublished = true');
  });

  it('throws 404 when deleting a missing review', async () => {
    const service = new ReviewsService({
      delete: vi.fn().mockResolvedValue({ affected: 0 }),
    } as never);
    await expect(service.delete(99)).rejects.toThrow(NotFoundException);
  });
});
