import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { rethrowPgConflict } from '../../common/database/pg-errors.js';
import { ListQueryDto } from '../../common/dto/list-query.dto.js';
import { listPage } from '../../common/query.js';
import { Institution } from './entities/institution.entity.js';
import { Resolution } from './entities/resolution.entity.js';
import {
  CreateInstitutionDto,
  CreateResolutionDto,
  UpdateInstitutionDto,
  UpdateResolutionDto,
} from './dto/institutional.dto.js';
@Injectable()
export class InstitutionalService {
  constructor(
    @InjectRepository(Institution)
    private readonly institutions: Repository<Institution>,
    @InjectRepository(Resolution)
    private readonly resolutions: Repository<Resolution>,
  ) {}
  listInstitutions(query: ListQueryDto) {
    const qb = this.institutions.createQueryBuilder('institution');
    if (query.search)
      qb.where('institution.name ILIKE :search', {
        search: `%${query.search}%`,
      });
    return listPage(qb, query, 'institution', 'id', ['id', 'name', 'type']);
  }
  async getInstitution(id: number) {
    const entity = await this.institutions.findOneBy({ id });
    if (!entity) throw new NotFoundException('Institution not found');
    return entity;
  }
  async requireInstitution(id: number) {
    if (!(await this.institutions.existsBy({ id })))
      throw new NotFoundException('Institution not found');
  }
  async createInstitution(dto: CreateInstitutionDto) {
    try {
      return await this.institutions.save(this.institutions.create(dto));
    } catch (error) {
      rethrowPgConflict(error, {
        unique: 'Institution could not be created',
      });
    }
  }
  async updateInstitution(id: number, dto: UpdateInstitutionDto) {
    await this.getInstitution(id);
    try {
      await this.institutions.update(id, dto);
      return this.getInstitution(id);
    } catch (error) {
      rethrowPgConflict(error, {
        unique: 'Institution could not be updated',
      });
    }
  }
  async deleteInstitution(id: number) {
    try {
      const result = await this.institutions.delete(id);
      if (!result.affected)
        throw new NotFoundException('Institution not found');
      return { deleted: true };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      rethrowPgConflict(error, {
        foreignKey: 'Institution is referenced by resolutions or job offers',
      });
    }
  }
  listResolutions(query: ListQueryDto) {
    const qb = this.resolutions
      .createQueryBuilder('resolution')
      .leftJoinAndSelect('resolution.institution', 'institution');
    if (query.search)
      qb.where(
        '(resolution.number ILIKE :search OR institution.name ILIKE :search)',
        { search: `%${query.search}%` },
      );
    return listPage(qb, query, 'resolution', 'issueDate', [
      'id',
      'number',
      'issueDate',
    ]);
  }
  async getResolution(id: number) {
    const entity = await this.resolutions.findOne({
      where: { id },
      relations: { institution: true },
    });
    if (!entity) throw new NotFoundException('Resolution not found');
    return entity;
  }
  async createResolution(dto: CreateResolutionDto) {
    await this.getInstitution(dto.institutionId);
    return this.resolutions.save(this.resolutions.create(dto));
  }
  async updateResolution(id: number, dto: UpdateResolutionDto) {
    await this.getResolution(id);
    if (dto.institutionId !== undefined)
      await this.getInstitution(dto.institutionId);
    await this.resolutions.update(id, dto);
    return this.getResolution(id);
  }
  async deleteResolution(id: number) {
    const result = await this.resolutions.delete(id);
    if (!result.affected) throw new NotFoundException('Resolution not found');
    return { deleted: true };
  }
}
