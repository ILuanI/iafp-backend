import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import type { Relation } from 'typeorm';
import { Program } from '../../academic/entities/program.entity.js';

export enum LeadModality {
  Presencial = 'presencial',
  Virtual = 'virtual',
  Distancia = 'distancia',
}

@Entity('leads')
export class Lead {
  @PrimaryGeneratedColumn() id: number;
  @Column({ name: 'first_name', type: 'varchar', length: 100 })
  firstName: string;
  @Column({ name: 'last_name', type: 'varchar', length: 100 })
  lastName: string;
  @Column({ type: 'varchar', length: 20 }) phone: string;
  @Column({ type: 'varchar', length: 8 }) dni: string;
  @Column({ type: 'varchar', length: 100 }) city: string;
  @Column({ type: 'enum', enum: LeadModality, enumName: 'lead_modality' })
  modality: LeadModality;
  @Column({ name: 'program_id', type: 'integer' }) programId: number;
  @ManyToOne(() => Program, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'program_id' })
  program: Relation<Program>;
  @Column({ type: 'varchar', length: 150 }) email: string;
  @Column({
    name: 'created_at',
    type: 'timestamptz',
    default: () => 'CURRENT_TIMESTAMP',
  })
  createdAt: Date;
  @Column({
    name: 'updated_at',
    type: 'timestamptz',
    default: () => 'CURRENT_TIMESTAMP',
  })
  updatedAt: Date;
}
