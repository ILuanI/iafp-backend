import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ListQueryDto } from '../../common/dto/list-query.dto.js';
import { listPage } from '../../common/query.js';
import { JobOffer } from './entities/job-offer.entity.js';
import { CreateJobOfferDto, UpdateJobOfferDto } from './dto/job-offer.dto.js';
import { InstitutionalService } from '../institutional/institutional.service.js';
import { AcademicService } from '../academic/academic.service.js';
type Actor = { role?: { name: string } } | undefined;
@Injectable()
export class EmploymentService {
  constructor(
    @InjectRepository(JobOffer) private readonly offers: Repository<JobOffer>,
    private readonly institutions: InstitutionalService,
    private readonly academics: AcademicService,
  ) {}
  async list(q: ListQueryDto, actor?: Actor) {
    const qb = this.offers
      .createQueryBuilder('offer')
      .leftJoinAndSelect('offer.institution', 'institution')
      .leftJoinAndSelect('offer.program', 'program');
    if (actor?.role?.name !== 'admin' && actor?.role?.name !== 'editor')
      qb.andWhere('offer.isActive = true').andWhere(
        '(offer.closingDate IS NULL OR offer.closingDate >= CURRENT_DATE)',
      );
    if (q.search)
      qb.andWhere(
        '(offer.name ILIKE :search OR offer.description ILIKE :search OR institution.name ILIKE :search)',
        { search: `%${q.search}%` },
      );
    return listPage(qb, q, 'offer', 'publishedDate', [
      'id',
      'name',
      'publishedDate',
      'closingDate',
      'vacancies',
    ]);
  }
  async get(id: number, actor?: Actor) {
    const qb = this.offers
      .createQueryBuilder('offer')
      .leftJoinAndSelect('offer.institution', 'institution')
      .leftJoinAndSelect('offer.program', 'program')
      .where('offer.id = :id', { id });
    if (actor?.role?.name !== 'admin' && actor?.role?.name !== 'editor')
      qb.andWhere('offer.isActive = true').andWhere(
        '(offer.closingDate IS NULL OR offer.closingDate >= CURRENT_DATE)',
      );
    const result = await qb.getOne();
    if (!result) throw new NotFoundException('Job offer not found');
    return result;
  }
  async create(dto: CreateJobOfferDto) {
    await this.requireReferences(dto.institutionId, dto.programId);
    return this.offers.save(
      this.offers.create({
        institutionId: dto.institutionId,
        programId: dto.programId ?? null,
        name: dto.name,
        description: dto.description,
        requirements: dto.requirements,
        responsibilities: dto.responsibilities,
        location: dto.location ?? null,
        vacancies: dto.vacancies,
        publishedDate: dto.publishedDate,
        closingDate: dto.closingDate ?? null,
        isActive: dto.isActive,
      }),
    );
  }
  async update(id: number, dto: UpdateJobOfferDto) {
    await this.get(id, { role: { name: 'admin' } });
    await this.requireReferences(dto.institutionId, dto.programId);
    const changes: {
      institutionId?: number;
      programId?: number | null;
      name?: string;
      description?: string;
      requirements?: Record<string, unknown>;
      responsibilities?: Record<string, unknown>;
      location?: string | null;
      vacancies?: number;
      publishedDate?: string;
      closingDate?: string | null;
      isActive?: boolean;
    } = {};
    if (dto.institutionId !== undefined)
      changes.institutionId = dto.institutionId;
    if (dto.programId !== undefined) changes.programId = dto.programId;
    if (dto.name !== undefined) changes.name = dto.name;
    if (dto.description !== undefined) changes.description = dto.description;
    if (dto.requirements !== undefined) changes.requirements = dto.requirements;
    if (dto.responsibilities !== undefined)
      changes.responsibilities = dto.responsibilities;
    if (dto.location !== undefined) changes.location = dto.location;
    if (dto.vacancies !== undefined) changes.vacancies = dto.vacancies;
    if (dto.publishedDate !== undefined)
      changes.publishedDate = dto.publishedDate;
    if (dto.closingDate !== undefined) changes.closingDate = dto.closingDate;
    if (dto.isActive !== undefined) changes.isActive = dto.isActive;
    await this.offers.update(id, changes);
    return this.get(id, { role: { name: 'admin' } });
  }
  async delete(id: number) {
    const result = await this.offers.delete(id);
    if (!result.affected) throw new NotFoundException('Job offer not found');
    return { deleted: true };
  }
  private async requireReferences(
    institutionId?: number,
    programId?: number | null,
  ) {
    if (institutionId !== undefined)
      await this.institutions.requireInstitution(institutionId);
    if (programId) await this.academics.requireProgram(programId);
  }
}
