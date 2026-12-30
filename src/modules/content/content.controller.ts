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
import { Public } from '../../common/decorators/public.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { ListQueryDto } from '../../common/dto/list-query.dto.js';
import { ContentService } from './content.service.js';
import {
  CreateMediaResourceDto,
  CreateNewsDto,
  CreateNewsDetailResourceDto,
  UpdateMediaResourceDto,
  UpdateNewsDto,
  UpdateNewsDetailResourceDto,
} from './dto/content.dto.js';

type AuthenticatedRequest = Request & { user?: { role: { name: string } } };
@ApiTags('content')
@Controller()
export class ContentController {
  constructor(private readonly content: ContentService) {}
  @Public() @Get('news') listNews(
    @Query() query: ListQueryDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.content.listNews(query, request.user);
  }
  @Public() @Get('news/:id') getNews(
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

  @Public() @Get('news-details') listDetails(
    @Query() query: ListQueryDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.content.listDetails(query, request.user);
  }
  @Public() @Get('news-details/:id') getDetail(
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

  @Public() @Get('media-files') listMedia(
    @Query() query: ListQueryDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.content.listMedia(query, request.user);
  }
  @Public() @Get('media-files/:id') getMedia(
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
    @Body() dto: UpdateMediaResourceDto,
  ) {
    return this.content.updateMedia(id, dto);
  }
  @Delete('media-files/:id')
  @Roles('admin', 'editor')
  @ApiMutationSecurity()
  deleteMedia(@Param('id', ParseIntPipe) id: number) {
    return this.content.deleteMedia(id);
  }
}
