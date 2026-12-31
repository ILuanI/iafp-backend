import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Institution } from './institution.entity.js';
import type { Relation } from 'typeorm';

@Entity('resolutions')
export class Resolution {
  @PrimaryGeneratedColumn() id: number;
  @Column({ name: 'institution_id', type: 'integer' }) institutionId: number;
  @ManyToOne(() => Institution, (institution) => institution.resolutions, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'institution_id' })
  institution: Relation<Institution>;
  @Column({ type: 'varchar', length: 50 }) number: string;
  @Column({ name: 'issue_date', type: 'date' }) issueDate: string;
  @Column({ name: 'file_url', type: 'text', nullable: true }) fileUrl:
    string | null;
  @Column({
    name: 'created_at',
    type: 'timestamptz',
    default: () => 'CURRENT_TIMESTAMP',
  })
  createdAt: Date;
}
