import {
  Column,
  Entity,
  JoinColumn,
  OneToMany,
  OneToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { News } from './news.entity.js';
import { MediaFile } from './media-file.entity.js';
import type { Relation } from 'typeorm';

@Entity('news_details')
export class NewsDetail {
  @PrimaryGeneratedColumn() id: number;
  @Column({ name: 'news_id', type: 'integer', unique: true }) newsId: number;
  @OneToOne(() => News, (news) => news.detail, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'news_id' })
  news: Relation<News>;
  @Column({ type: 'text' }) content: string;
  @OneToMany(() => MediaFile, (media) => media.newsDetail)
  mediaFiles: Relation<MediaFile[]>;
}
