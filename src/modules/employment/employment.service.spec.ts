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

  it('rejects closingDate earlier than publishedDate on create', async () => {
    const service = new EmploymentService(
      {} as never,
      {} as never,
      {} as never,
    );
    await expect(
      service.create({
        institutionId: 1,
        name: 'Developer',
        description: 'Role',
        vacancies: 1,
        publishedDate: '2026-05-10',
        closingDate: '2026-05-01',
        isActive: true,
      }),
    ).rejects.toMatchObject({ status: 400 });
  });

  it('rejects closingDate earlier than existing publishedDate on update', async () => {
    const qb = {
      leftJoinAndSelect: vi.fn().mockReturnThis(),
      where: vi.fn().mockReturnThis(),
      getOne: vi.fn().mockResolvedValue({
        id: 10,
        publishedDate: '2026-05-10',
        closingDate: null,
      }),
    };
    const offers = { createQueryBuilder: vi.fn(() => qb) };
    const service = new EmploymentService(
      offers as never,
      {} as never,
      {} as never,
    );
    await expect(
      service.update(10, { closingDate: '2026-05-01' }),
    ).rejects.toMatchObject({ status: 400 });
  });
});
