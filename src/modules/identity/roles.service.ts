import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Role } from './entities/role.entity.js';
import { CreateRoleDto, UpdateRoleDto } from './dto/role.dto.js';
import { ListQueryDto } from '../../common/dto/list-query.dto.js';
import { listPage } from '../../common/query.js';

@Injectable()
export class RolesService {
  constructor(
    @InjectRepository(Role) private readonly roles: Repository<Role>,
  ) {}
  list(query: ListQueryDto) {
    const qb = this.roles.createQueryBuilder('role');
    if (query.search)
      qb.where('(role.name ILIKE :search OR role.description ILIKE :search)', {
        search: `%${query.search}%`,
      });
    return listPage(qb, query, 'role', 'id', ['id', 'name']);
  }
  async get(id: number) {
    const role = await this.roles.findOneBy({ id });
    if (!role) throw new NotFoundException('Role not found');
    return role;
  }
  async create(dto: CreateRoleDto) {
    try {
      return await this.roles.save(this.roles.create(dto));
    } catch (error) {
      this.conflict(error);
    }
  }
  async update(id: number, dto: UpdateRoleDto) {
    await this.get(id);
    try {
      await this.roles.update(id, dto);
      return this.get(id);
    } catch (error) {
      this.conflict(error);
    }
  }
  async remove(id: number) {
    try {
      const result = await this.roles.delete(id);
      if (!result.affected) throw new NotFoundException('Role not found');
      return { deleted: true };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      if (
        error &&
        typeof error === 'object' &&
        'code' in error &&
        error.code === '23503'
      )
        throw new ConflictException('Role is assigned to users');
      throw error;
    }
  }
  private conflict(error: unknown): never {
    if (
      error &&
      typeof error === 'object' &&
      'code' in error &&
      error.code === '23505'
    )
      throw new ConflictException('Role name already exists');
    throw error;
  }
}
