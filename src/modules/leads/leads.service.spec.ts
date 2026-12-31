import { NotFoundException } from '@nestjs/common';
import { LeadModality } from './entities/lead.entity.js';
import { LeadsService } from './leads.service.js';

const dto = {
  firstName: 'Ana',
  lastName: 'Torres',
  phone: '+51945678123',
  dni: '47891234',
  city: 'Trujillo',
  modality: LeadModality.Presencial,
  programId: 3,
  email: 'ana@example.com',
};

describe('LeadsService', () => {
  it('validates the program and returns the created lead with its relation', async () => {
    const createdLead = { id: 1, ...dto };
    const repository = {
      create: vi.fn((value) => value),
      save: vi.fn().mockResolvedValue(createdLead),
      findOne: vi.fn().mockResolvedValue({
        ...createdLead,
        program: { id: 3, name: 'Auxiliar de Enfermería' },
      }),
    };
    const academics = { requireProgram: vi.fn().mockResolvedValue(undefined) };
    const service = new LeadsService(repository as never, academics as never);

    const result = await service.create(dto);

    expect(academics.requireProgram).toHaveBeenCalledWith(3);
    expect(repository.save).toHaveBeenCalledWith(dto);
    expect(result).toMatchObject({ id: 1, email: dto.email });
  });

  it('throws 404 when deleting a missing lead', async () => {
    const service = new LeadsService(
      { delete: vi.fn().mockResolvedValue({ affected: 0 }) } as never,
      { requireProgram: vi.fn() } as never,
    );
    await expect(service.delete(99)).rejects.toThrow(NotFoundException);
  });
});
