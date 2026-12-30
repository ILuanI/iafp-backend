import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('reviews')
export class Review {
  @PrimaryGeneratedColumn() id: number;
  @Column({ type: 'varchar', length: 100 }) author: string;
  @Column({ type: 'text' }) comment: string;
  @Column({ name: 'photo_url', type: 'text', nullable: true }) photoUrl:
    string | null;
  @Column({
    name: 'created_at',
    type: 'timestamptz',
    default: () => 'CURRENT_TIMESTAMP',
  })
  createdAt: Date;
  @Column({ name: 'is_published', type: 'boolean', default: false })
  isPublished: boolean;
}
