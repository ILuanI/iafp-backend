import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Resolution } from './resolution.entity.js';
import { JobOffer } from '../../employment/entities/job-offer.entity.js';
import type { Relation } from 'typeorm';

export enum InstitutionType {
  University = 'university',
  Other = 'other',
}

@Entity('institutions')
export class Institution {
  @PrimaryGeneratedColumn() id: number;
  @Column({ type: 'varchar', length: 150 }) name: string;
  @Column({ type: 'enum', enum: InstitutionType, enumName: 'institution_type' })
  type: InstitutionType;
  @Column({ name: 'logo_url', type: 'text', nullable: true }) logoUrl:
    string | null;
  @Column({ type: 'text', nullable: true }) website: string | null;
  @OneToMany(() => Resolution, (resolution) => resolution.institution)
  resolutions: Relation<Resolution[]>;
  @OneToMany(() => JobOffer, (offer) => offer.institution)
  jobOffers: Relation<JobOffer[]>;
}
