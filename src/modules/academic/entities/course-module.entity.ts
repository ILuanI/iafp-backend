import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Program } from './program.entity.js';
import type { Relation } from 'typeorm';

@Entity('modules')
export class CourseModule {
  @PrimaryGeneratedColumn() id: number;
  @Column({ name: 'program_id', type: 'integer' }) programId: number;
  @ManyToOne(() => Program, (program) => program.modules, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'program_id' })
  program: Relation<Program>;
  @Column({ type: 'varchar', length: 150 }) name: string;
  @Column({ type: 'text', nullable: true }) description: string | null;
}
