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
import type { Request } from 'express';
import { ApiMutationSecurity } from '../../common/decorators/api-mutation-security.decorator.js';
import { Public } from '../../common/decorators/public.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { ListQueryDto } from '../../common/dto/list-query.dto.js';
import { CreateReviewDto, UpdateReviewDto } from './dto/content.dto.js';
import { ReviewsService } from './reviews.service.js';

type AuthenticatedRequest = Request & { user?: { role: { name: string } } };

@ApiTags('content')
@Controller('reviews')
export class ReviewsController {
  constructor(private readonly reviews: ReviewsService) {}

  @Public()
  @Get()
  list(@Query() query: ListQueryDto, @Req() request: AuthenticatedRequest) {
    return this.reviews.list(query, request.user);
  }

  @Public()
  @Get(':id')
  get(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.reviews.get(id, request.user);
  }

  @Post()
  @Roles('admin', 'editor')
  @ApiMutationSecurity()
  create(@Body() dto: CreateReviewDto) {
    return this.reviews.create(dto);
  }

  @Patch(':id')
  @Roles('admin', 'editor')
  @ApiMutationSecurity()
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateReviewDto) {
    return this.reviews.update(id, dto);
  }

  @Delete(':id')
  @Roles('admin', 'editor')
  @ApiMutationSecurity()
  delete(@Param('id', ParseIntPipe) id: number) {
    return this.reviews.delete(id);
  }
}
