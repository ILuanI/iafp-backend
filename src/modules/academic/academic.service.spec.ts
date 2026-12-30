import { AcademicService } from './academic.service.js';

describe('AcademicService', () => {
  it('rejects a program whose area does not exist', async () => {
    const areas = { findOneBy: vi.fn().mockResolvedValue(null) };
    const service = new AcademicService(
      areas as never,
      {} as never,
      {} as never,
    );
    await expect(
      service.createProgram({
        areaId: 41,
        name: 'Program',
        slug: 'program',
        type: 'diploma_course' as never,
        modality: 'online' as never,
      }),
    ).rejects.toMatchObject({ status: 404 });
  });
});
