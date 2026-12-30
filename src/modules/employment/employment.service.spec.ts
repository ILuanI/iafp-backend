import { EmploymentService } from './employment.service.js';

describe('EmploymentService', () => {
  it('shows only active offers that have not expired to anonymous readers', async () => {
    const qb = {
      leftJoinAndSelect: vi.fn().mockReturnThis(),
      andWhere: vi.fn().mockReturnThis(),
      orderBy: vi.fn().mockReturnThis(),
      skip: vi.fn().mockReturnThis(),
      take: vi.fn().mockReturnThis(),
      getManyAndCount: vi.fn().mockResolvedValue([[], 0]),
    };
    const offers = { createQueryBuilder: vi.fn(() => qb) };
    const service = new EmploymentService(
      offers as never,
      {} as never,
      {} as never,
    );
    await service.list({ page: 1, limit: 20, order: 'DESC' });
    expect(qb.andWhere).toHaveBeenCalledWith('offer.isActive = true');
    expect(qb.andWhere).toHaveBeenCalledWith(
      '(offer.closingDate IS NULL OR offer.closingDate >= CURRENT_DATE)',
    );
  });
});
