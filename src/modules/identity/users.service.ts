import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as argon2 from 'argon2';
import { Repository } from 'typeorm';
import { User } from './entities/user.entity.js';
import { Role } from './entities/role.entity.js';
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { ListQueryDto } from '../../common/dto/list-query.dto.js';
import { listPage } from '../../common/query.js';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    @InjectRepository(Role) private readonly roles: Repository<Role>,
  ) {}
  findSessionUser(id: number) {
    return this.users.findOne({
      where: { id },
      relations: { role: true },
      select: {
        id: true,
        firstName: true,
        lastName: true,
        email: true,
        isActive: true,
        role: { id: true, name: true },
      },
    });
  }
  async findCredentials(email: string) {
    return this.users
      .createQueryBuilder('user')
      .addSelect('user.passwordHash')
      .leftJoinAndSelect('user.role', 'role')
      .where('LOWER(user.email) = LOWER(:email)', { email })
      .getOne();
  }
  async updateLastLogin(id: number) {
    await this.users.update(id, { lastLogin: new Date() });
  }
  async list(query: ListQueryDto) {
    const qb = this.users
      .createQueryBuilder('user')
      .leftJoinAndSelect('user.role', 'role');
    if (query.search)
      qb.andWhere(
        '(user.email ILIKE :search OR user.firstName ILIKE :search OR user.lastName ILIKE :search)',
        { search: `%${query.search}%` },
      );
    return listPage(qb, query, 'user', 'id', [
      'id',
      'email',
      'firstName',
      'lastName',
      'createdAt',
    ]);
  }
  async get(id: number) {
    const user = await this.users.findOne({
      where: { id },
      relations: { role: true },
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }
  async create(dto: CreateUserDto) {
    await this.ensureRole(dto.roleId);
    try {
      const user = this.users.create({
        roleId: dto.roleId,
        firstName: dto.firstName,
        lastName: dto.lastName,
        email: dto.email.trim().toLowerCase(),
        isActive: dto.isActive,
        passwordHash: await argon2.hash(dto.password, {
          type: argon2.argon2id,
        }),
      });
      const created = await this.users.save(user);
      return this.get(created.id);
    } catch (error) {
      this.rethrowConflict(error);
    }
  }
  async update(id: number, dto: UpdateUserDto) {
    const current = await this.get(id);
    if (dto.roleId !== undefined) await this.ensureRole(dto.roleId);
    const changes: Partial<User> = { updatedAt: new Date() };
    if (dto.roleId !== undefined) changes.roleId = dto.roleId;
    if (dto.firstName !== undefined) changes.firstName = dto.firstName;
    if (dto.lastName !== undefined) changes.lastName = dto.lastName;
    if (dto.email !== undefined) changes.email = dto.email.trim().toLowerCase();
    if (dto.isActive !== undefined) changes.isActive = dto.isActive;
    if (dto.password !== undefined)
      changes.passwordHash = await argon2.hash(dto.password, {
        type: argon2.argon2id,
      });
    try {
      await this.users.update(id, changes);
      return this.get(id);
    } catch (error) {
      this.rethrowConflict(error);
    }
    return current;
  }
  async remove(id: number) {
    const result = await this.users.delete(id);
    if (!result.affected) throw new NotFoundException('User not found');
    return { deleted: true };
  }
  private async ensureRole(id: number) {
    if (!(await this.roles.existsBy({ id })))
      throw new NotFoundException('Role not found');
  }
  private rethrowConflict(error: unknown): never {
    if (
      error &&
      typeof error === 'object' &&
      'code' in error &&
      error.code === '23505'
    )
      throw new ConflictException('Email already exists');
    throw error;
  }
}
