import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Area } from './area.entity.js';
import { CourseModule } from './course-module.entity.js';
import { JobOffer } from '../../employment/entities/job-offer.entity.js';
import type { Relation } from 'typeorm';

export enum ProgramType {
  DiplomaCourse = 'diploma_course',
  Specialization = 'specialization',
}
export enum ProgramModality {
  Online = 'online',
  OnSite = 'on_site',
  Distance = 'distance',
}

@Entity('programs')
export class Program {
  @PrimaryGeneratedColumn() id: number;
  @Column({ name: 'area_id', type: 'integer' }) areaId: number;
  @ManyToOne(() => Area, (area) => area.programs, {
    nullable: false,
    onDelete: 'RESTRICT',
  })
  @JoinColumn({ name: 'area_id' })
  area: Relation<Area>;
  @Column({ type: 'varchar', length: 150 }) name: string;
  @Column({ type: 'varchar', length: 180, unique: true }) slug: string;
  @Column({ type: 'text', nullable: true }) description: string | null;
  @Column({ name: 'image_url', type: 'text', nullable: true }) imageUrl:
    string | null;
  @Column({ type: 'enum', enum: ProgramType, enumName: 'program_type' })
  type: ProgramType;
  @Column({ type: 'enum', enum: ProgramModality, enumName: 'program_modality' })
  modality: ProgramModality;
  @OneToMany(() => CourseModule, (module) => module.program)
  modules: Relation<CourseModule[]>;
  @OneToMany(() => JobOffer, (offer) => offer.program) jobOffers: Relation<
    JobOffer[]
  >;
}
