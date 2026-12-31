import { Column, Entity, OneToOne, PrimaryGeneratedColumn } from 'typeorm';
import { NewsDetail } from './news-detail.entity.js';
import type { Relation } from 'typeorm';

@Entity('news')
export class News {
  @PrimaryGeneratedColumn() id: number;
  @Column({ type: 'varchar', length: 200 }) title: string;
  @Column({ type: 'varchar', length: 220, unique: true }) slug: string;
  @Column({ type: 'varchar', length: 300 }) summary: string;
  @Column({ type: 'varchar', length: 80, nullable: true }) category: string | null;
  @Column({ name: 'image_url', type: 'text', nullable: true }) imageUrl:
    string | null;
  @Column({ name: 'facebook_url', type: 'text', nullable: true }) facebookUrl:
    string | null;
  @Column({ name: 'published_at', type: 'timestamptz', nullable: true })
  publishedAt: Date | null;
  @Column({ name: 'is_published', type: 'boolean', default: false })
  isPublished: boolean;
  @OneToOne(() => NewsDetail, (detail) => detail.news)
  detail: Relation<NewsDetail>;
}
