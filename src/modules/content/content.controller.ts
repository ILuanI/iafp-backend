import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  Req,
} from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { ApiMutationSecurity } from '../../common/decorators/api-mutation-security.decorator.js';
import type { Request } from 'express';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { ListQueryDto } from '../../common/dto/list-query.dto.js';
import { ContentService } from './content.service.js';
import {
  CreateMediaFileDto,
  CreateMediaResourceDto,
  CreateNewsDto,
  CreateNewsDetailResourceDto,
  CreateReviewDto,
  UpdateNewsDto,
  UpdateNewsDetailResourceDto,
  UpdateReviewDto,
} from './dto/content.dto.js';

type AuthenticatedRequest = Request & { user?: { role: { name: string } } };
@ApiTags('content')
@Controller()
export class ContentController {
  constructor(private readonly content: ContentService) {}
  @Get('news') listNews(
    @Query() query: ListQueryDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.content.listNews(query, request.user);
  }
  @Get('news/:id') getNews(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.content.getNews(id, request.user);
  }
  @Post('news')
  @Roles('admin', 'editor')
  @ApiMutationSecurity()
  createNews(@Body() dto: CreateNewsDto) {
    return this.content.createNews(dto);
  }
  @Patch('news/:id')
  @Roles('admin', 'editor')
  @ApiMutationSecurity()
  updateNews(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateNewsDto,
  ) {
    return this.content.updateNews(id, dto);
  }
  @Delete('news/:id')
  @Roles('admin', 'editor')
  @ApiMutationSecurity()
  deleteNews(@Param('id', ParseIntPipe) id: number) {
    return this.content.deleteNews(id);
  }

  @Get('news-details') listDetails(
    @Query() query: ListQueryDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.content.listDetails(query, request.user);
  }
  @Get('news-details/:id') getDetail(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.content.getDetail(id, request.user);
  }
  @Post('news-details')
  @Roles('admin', 'editor')
  @ApiMutationSecurity()
  createDetail(@Body() dto: CreateNewsDetailResourceDto) {
    return this.content.createDetail(dto);
  }
  @Patch('news-details/:id')
  @Roles('admin', 'editor')
  @ApiMutationSecurity()
  updateDetail(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateNewsDetailResourceDto,
  ) {
    return this.content.updateDetail(id, dto);
  }
  @Delete('news-details/:id')
  @Roles('admin', 'editor')
  @ApiMutationSecurity()
  deleteDetail(@Param('id', ParseIntPipe) id: number) {
    return this.content.deleteDetail(id);
  }

  @Get('media-files') listMedia(
    @Query() query: ListQueryDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.content.listMedia(query, request.user);
  }
  @Get('media-files/:id') getMedia(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.content.getMedia(id, request.user);
  }
  @Post('media-files')
  @Roles('admin', 'editor')
  @ApiMutationSecurity()
  createMedia(@Body() dto: CreateMediaResourceDto) {
    return this.content.createMedia(dto);
  }
  @Patch('media-files/:id')
  @Roles('admin', 'editor')
  @ApiMutationSecurity()
  updateMedia(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: Partial<CreateMediaFileDto>,
  ) {
    return this.content.updateMedia(id, dto);
  }
  @Delete('media-files/:id')
  @Roles('admin', 'editor')
  @ApiMutationSecurity()
  deleteMedia(@Param('id', ParseIntPipe) id: number) {
    return this.content.deleteMedia(id);
  }

  @Get('reviews') listReviews(
    @Query() query: ListQueryDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.content.listReviews(query, request.user);
  }
  @Get('reviews/:id') getReview(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.content.getReview(id, request.user);
  }
  @Post('reviews')
  @Roles('admin', 'editor')
  @ApiMutationSecurity()
  createReview(@Body() dto: CreateReviewDto) {
    return this.content.createReview(dto);
  }
  @Patch('reviews/:id')
  @Roles('admin', 'editor')
  @ApiMutationSecurity()
  updateReview(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateReviewDto,
  ) {
    return this.content.updateReview(id, dto);
  }
  @Delete('reviews/:id')
  @Roles('admin', 'editor')
  @ApiMutationSecurity()
  deleteReview(@Param('id', ParseIntPipe) id: number) {
    return this.content.deleteReview(id);
  }
}
