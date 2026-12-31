import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { rethrowPgConflict } from '../../common/database/pg-errors.js';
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
      rethrowPgConflict(error, { unique: 'Role name already exists' });
    }
  }
  async update(id: number, dto: UpdateRoleDto) {
    await this.get(id);
    try {
      await this.roles.update(id, dto);
      return this.get(id);
    } catch (error) {
      rethrowPgConflict(error, { unique: 'Role name already exists' });
    }
  }
  async remove(id: number) {
    try {
      const result = await this.roles.delete(id);
      if (!result.affected) throw new NotFoundException('Role not found');
      return { deleted: true };
    } catch (error) {
      if (error instanceof NotFoundException) throw error;
      rethrowPgConflict(error, { foreignKey: 'Role is assigned to users' });
    }
  }
}
