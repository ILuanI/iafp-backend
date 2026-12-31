import { InstitutionalService } from './institutional.service.js';

describe('InstitutionalService', () => {
  it('returns 404 when a resolution references a missing institution', async () => {
    const institutions = { findOneBy: vi.fn().mockResolvedValue(null) };
    const service = new InstitutionalService(
      institutions as never,
      {} as never,
    );
    await expect(
      service.createResolution({
        institutionId: 99,
        number: 'R-1',
        issueDate: '2026-01-01',
      }),
    ).rejects.toMatchObject({ status: 404 });
  });

  it('returns 409 when deleting an institution with references', async () => {
    const institutions = {
      delete: vi.fn().mockRejectedValue({ code: '23503' }),
    };
    const service = new InstitutionalService(
      institutions as never,
      {} as never,
    );
    await expect(service.deleteInstitution(1)).rejects.toMatchObject({
      status: 409,
    });
  });
});
