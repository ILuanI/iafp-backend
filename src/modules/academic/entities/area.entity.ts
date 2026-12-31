import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { Program } from './program.entity.js';

@Entity('areas')
export class Area {
  @PrimaryGeneratedColumn() id: number;
  @Column({ type: 'varchar', length: 100, unique: true }) name: string;
  @Column({ type: 'text', nullable: true }) description: string | null;
  @OneToMany(() => Program, (program) => program.area) programs: Program[];
}
