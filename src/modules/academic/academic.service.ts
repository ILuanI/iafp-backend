import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { rethrowPgConflict } from '../../common/database/pg-errors.js';
import { ListQueryDto } from '../../common/dto/list-query.dto.js';
import { listPage } from '../../common/query.js';
import { Area } from './entities/area.entity.js';
import { Program } from './entities/program.entity.js';
import { CourseModule } from './entities/course-module.entity.js';
import {
  CreateAreaDto,
  CreateCourseModuleDto,
  CreateProgramDto,
  UpdateAreaDto,
  UpdateCourseModuleDto,
  UpdateProgramDto,
} from './dto/academic.dto.js';
@Injectable()
export class AcademicService {
  constructor(
    @InjectRepository(Area) private readonly areas: Repository<Area>,
    @InjectRepository(Program) private readonly programs: Repository<Program>,
    @InjectRepository(CourseModule)
    private readonly modules: Repository<CourseModule>,
  ) {}
  listAreas(q: ListQueryDto) {
    const qb = this.areas.createQueryBuilder('area');
    if (q.search)
      qb.where('area.name ILIKE :search OR area.description ILIKE :search', {
        search: `%${q.search}%`,
      });
    return listPage(qb, q, 'area', 'id', ['id', 'name']);
  }
  async getArea(id: number) {
    const row = await this.areas.findOneBy({ id });
    if (!row) throw new NotFoundException('Area not found');
    return row;
  }
  async createArea(dto: CreateAreaDto) {
    try {
      return await this.areas.save(this.areas.create(dto));
    } catch (e) {
      rethrowPgConflict(e, { unique: 'Area name already exists' });
    }
  }
  async updateArea(id: number, dto: UpdateAreaDto) {
    await this.getArea(id);
    try {
      await this.areas.update(id, dto);
      return this.getArea(id);
    } catch (e) {
      rethrowPgConflict(e, { unique: 'Area name already exists' });
    }
  }
  async deleteArea(id: number) {
    try {
      const result = await this.areas.delete(id);
      if (!result.affected) throw new NotFoundException('Area not found');
      return { deleted: true };
    } catch (e) {
      if (e instanceof NotFoundException) throw e;
      rethrowPgConflict(e, {
        foreignKey: 'Area has associated programs and cannot be deleted',
      });
    }
  }
  listPrograms(q: ListQueryDto, areaId?: number) {
    const qb = this.programs
      .createQueryBuilder('program')
      .leftJoinAndSelect('program.area', 'area');
    if (q.search)
      qb.andWhere(
        '(program.name ILIKE :search OR program.description ILIKE :search)',
        { search: `%${q.search}%` },
      );
    if (areaId) qb.andWhere('program.areaId = :areaId', { areaId });
    return listPage(qb, q, 'program', 'id', ['id', 'name', 'slug']);
  }
  async getProgram(id: number) {
    const row = await this.programs.findOne({
      where: { id },
      relations: { area: true, modules: true },
    });
    if (!row) throw new NotFoundException('Program not found');
    return row;
  }
  async requireProgram(id: number) {
    if (!(await this.programs.existsBy({ id })))
      throw new NotFoundException('Program not found');
  }
  async createProgram(dto: CreateProgramDto) {
    await this.getArea(dto.areaId);
    try {
      return await this.programs.save(this.programs.create(dto));
    } catch (e) {
      rethrowPgConflict(e, { unique: 'Program slug already exists' });
    }
  }
  async updateProgram(id: number, dto: UpdateProgramDto) {
    await this.getProgram(id);
    if (dto.areaId !== undefined) await this.getArea(dto.areaId);
    try {
      await this.programs.update(id, dto);
      return this.getProgram(id);
    } catch (e) {
      rethrowPgConflict(e, { unique: 'Program slug already exists' });
    }
  }
  async deleteProgram(id: number) {
    try {
      const result = await this.programs.delete(id);
      if (!result.affected) throw new NotFoundException('Program not found');
      return { deleted: true };
    } catch (e) {
      if (e instanceof NotFoundException) throw e;
      rethrowPgConflict(e, {
        foreignKey: 'Program is referenced by modules or job offers',
      });
    }
  }
  listModules(q: ListQueryDto, programId?: number) {
    const qb = this.modules
      .createQueryBuilder('module')
      .leftJoinAndSelect('module.program', 'program');
    if (q.search)
      qb.andWhere(
        '(module.name ILIKE :search OR module.description ILIKE :search)',
        { search: `%${q.search}%` },
      );
    if (programId) qb.andWhere('module.programId = :programId', { programId });
    return listPage(qb, q, 'module', 'id', ['id', 'name']);
  }
  async getModule(id: number) {
    const row = await this.modules.findOne({
      where: { id },
      relations: { program: true },
    });
    if (!row) throw new NotFoundException('Course module not found');
    return row;
  }
  async createModule(dto: CreateCourseModuleDto) {
    await this.getProgram(dto.programId);
    return this.modules.save(this.modules.create(dto));
  }
  async updateModule(id: number, dto: UpdateCourseModuleDto) {
    await this.getModule(id);
    if (dto.programId !== undefined) await this.getProgram(dto.programId);
    await this.modules.update(id, dto);
    return this.getModule(id);
  }
  async deleteModule(id: number) {
    const result = await this.modules.delete(id);
    if (!result.affected)
      throw new NotFoundException('Course module not found');
    return { deleted: true };
  }
}
