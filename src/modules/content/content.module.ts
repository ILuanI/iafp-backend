import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { News } from './entities/news.entity.js';
import { NewsDetail } from './entities/news-detail.entity.js';
import { MediaFile } from './entities/media-file.entity.js';
import { Review } from './entities/review.entity.js';
import { ContentService } from './content.service.js';
import { ContentController } from './content.controller.js';
import { ReviewsService } from './reviews.service.js';
import { ReviewsController } from './reviews.controller.js';

@Module({
  imports: [TypeOrmModule.forFeature([News, NewsDetail, MediaFile, Review])],
  controllers: [ContentController, ReviewsController],
  providers: [ContentService, ReviewsService],
  exports: [ContentService],
})
export class ContentModule {}
