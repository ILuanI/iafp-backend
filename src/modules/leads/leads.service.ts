import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ListQueryDto } from '../../common/dto/list-query.dto.js';
import { listPage } from '../../common/query.js';
import { AcademicService } from '../academic/academic.service.js';
import { CreateLeadDto, UpdateLeadDto } from './dto/lead.dto.js';
import { Lead } from './entities/lead.entity.js';

@Injectable()
export class LeadsService {
  constructor(
    @InjectRepository(Lead) private readonly leads: Repository<Lead>,
    private readonly academics: AcademicService,
  ) {}

  list(query: ListQueryDto) {
    const qb = this.leads
      .createQueryBuilder('lead')
      .leftJoinAndSelect('lead.program', 'program');
    if (query.search)
      qb.andWhere(
        '(lead.firstName ILIKE :search OR lead.lastName ILIKE :search OR lead.email ILIKE :search OR lead.dni ILIKE :search OR lead.phone ILIKE :search OR lead.city ILIKE :search OR program.name ILIKE :search)',
        { search: `%${query.search}%` },
      );
    return listPage(qb, query, 'lead', 'createdAt', [
      'id',
      'createdAt',
      'firstName',
      'lastName',
      'email',
    ]);
  }

  async get(id: number) {
    const lead = await this.leads.findOne({
      where: { id },
      relations: { program: true },
    });
    if (!lead) throw new NotFoundException('Lead not found');
    return lead;
  }

  async create(dto: CreateLeadDto) {
    await this.academics.requireProgram(dto.programId);
    const created = await this.leads.save(this.leads.create(dto));
    return this.get(created.id);
  }

  async update(id: number, dto: UpdateLeadDto) {
    await this.get(id);
    if (dto.programId !== undefined)
      await this.academics.requireProgram(dto.programId);
    const changes: Partial<Lead> = { updatedAt: new Date() };
    if (dto.firstName !== undefined) changes.firstName = dto.firstName;
    if (dto.lastName !== undefined) changes.lastName = dto.lastName;
    if (dto.phone !== undefined) changes.phone = dto.phone;
    if (dto.dni !== undefined) changes.dni = dto.dni;
    if (dto.city !== undefined) changes.city = dto.city;
    if (dto.modality !== undefined) changes.modality = dto.modality;
    if (dto.programId !== undefined) changes.programId = dto.programId;
    if (dto.email !== undefined) changes.email = dto.email;
    await this.leads.update(id, changes);
    return this.get(id);
  }

  async delete(id: number) {
    const result = await this.leads.delete(id);
    if (!result.affected) throw new NotFoundException('Lead not found');
    return { deleted: true };
  }
}
