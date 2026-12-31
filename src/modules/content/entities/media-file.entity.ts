import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { NewsDetail } from './news-detail.entity.js';
import type { Relation } from 'typeorm';

export enum MediaType {
  Image = 'image',
  Video = 'video',
}

@Entity('media_files')
export class MediaFile {
  @PrimaryGeneratedColumn() id: number;
  @Column({ name: 'news_detail_id', type: 'integer' }) newsDetailId: number;
  @ManyToOne(() => NewsDetail, (detail) => detail.mediaFiles, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'news_detail_id' })
  newsDetail: Relation<NewsDetail>;
  @Column({ type: 'enum', enum: MediaType, enumName: 'media_type' })
  type: MediaType;
  @Column({ type: 'text' }) url: string;
  @Column({ type: 'varchar', length: 200, nullable: true }) description:
    string | null;
  @Column({ name: 'sort_order', type: 'smallint', default: 0 })
  sortOrder: number;
}
