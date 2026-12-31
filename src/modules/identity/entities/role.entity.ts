import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { User } from './user.entity.js';
import type { Relation } from 'typeorm';

@Entity('roles')
export class Role {
  @PrimaryGeneratedColumn() id: number;
  @Column({ type: 'varchar', length: 50, unique: true }) name: string;
  @Column({ type: 'text', nullable: true }) description: string | null;
  @OneToMany(() => User, (user) => user.role) users: Relation<User[]>;
}
