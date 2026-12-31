import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import {
  canReviewDrafts,
  type RequestActor,
} from '../../common/auth/editorial-access.js';
import { ListQueryDto } from '../../common/dto/list-query.dto.js';
import { listPage } from '../../common/query.js';
import { JobOffer } from './entities/job-offer.entity.js';
import { CreateJobOfferDto, UpdateJobOfferDto } from './dto/job-offer.dto.js';
import { InstitutionalService } from '../institutional/institutional.service.js';
import { AcademicService } from '../academic/academic.service.js';
@Injectable()
export class EmploymentService {
  constructor(
    @InjectRepository(JobOffer) private readonly offers: Repository<JobOffer>,
    private readonly institutions: InstitutionalService,
    private readonly academics: AcademicService,
  ) {}
  async list(q: ListQueryDto, actor?: RequestActor) {
    const qb = this.offers
      .createQueryBuilder('offer')
      .leftJoinAndSelect('offer.institution', 'institution')
      .leftJoinAndSelect('offer.program', 'program');
    if (!canReviewDrafts(actor))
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
  async get(id: number, actor?: RequestActor) {
    const qb = this.offers
      .createQueryBuilder('offer')
      .leftJoinAndSelect('offer.institution', 'institution')
      .leftJoinAndSelect('offer.program', 'program')
      .where('offer.id = :id', { id });
    if (!canReviewDrafts(actor))
      qb.andWhere('offer.isActive = true').andWhere(
        '(offer.closingDate IS NULL OR offer.closingDate >= CURRENT_DATE)',
      );
    const result = await qb.getOne();
    if (!result) throw new NotFoundException('Job offer not found');
    return result;
  }
  async create(dto: CreateJobOfferDto) {
    this.validateDates(dto.publishedDate, dto.closingDate);
    await this.requireReferences(dto.institutionId, dto.programId);
    return this.offers.save(
      this.offers.create({
        institutionId: dto.institutionId,
        programId: dto.programId ?? null,
        name: dto.name,
        imageUrl: dto.imageUrl ?? null,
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
    const current = await this.get(id, { role: { name: 'admin' } });
    const publishedDate = dto.publishedDate ?? current.publishedDate;
    const closingDate =
      dto.closingDate === undefined ? current.closingDate : dto.closingDate;
    this.validateDates(publishedDate, closingDate);
    await this.requireReferences(dto.institutionId, dto.programId);
    const changes: {
      institutionId?: number;
      programId?: number | null;
      name?: string;
      imageUrl?: string | null;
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
    if (dto.imageUrl !== undefined) changes.imageUrl = dto.imageUrl;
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
  private validateDates(publishedDate: string, closingDate?: string | null) {
    if (closingDate && closingDate.slice(0, 10) < publishedDate.slice(0, 10))
      throw new BadRequestException(
        'closingDate cannot be earlier than publishedDate',
      );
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
