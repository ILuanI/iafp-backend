import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Institution } from '../../institutional/entities/institution.entity.js';
import { Program } from '../../academic/entities/program.entity.js';
import type { Relation } from 'typeorm';

@Entity('job_offers')
export class JobOffer {
  @PrimaryGeneratedColumn() id: number;
  @Column({ name: 'institution_id', type: 'integer' }) institutionId: number;
  @ManyToOne(() => Institution, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'institution_id' })
  institution: Relation<Institution>;
  @Column({ name: 'program_id', type: 'integer', nullable: true }) programId:
    number | null;
  @ManyToOne(() => Program, {
    nullable: true,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'program_id' })
  program: Relation<Program> | null;
  @Column({ type: 'varchar', length: 150 }) name: string;
  @Column({ name: 'image_url', type: 'text', nullable: true }) imageUrl:
    string | null;
  @Column({ type: 'text' }) description: string;
  @Column({ type: 'jsonb', nullable: true }) requirements: unknown;
  @Column({ type: 'jsonb', nullable: true }) responsibilities: unknown;
  @Column({ type: 'varchar', length: 200, nullable: true }) location:
    string | null;
  @Column({ type: 'smallint', default: 1 }) vacancies: number;
  @Column({ name: 'published_date', type: 'date' }) publishedDate: string;
  @Column({ name: 'closing_date', type: 'date', nullable: true }) closingDate:
    string | null;
  @Column({ name: 'is_active', type: 'boolean', default: false })
  isActive: boolean;
}
