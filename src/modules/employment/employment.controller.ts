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
import { Public } from '../../common/decorators/public.decorator.js';
import type { Request } from 'express';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { ListQueryDto } from '../../common/dto/list-query.dto.js';
import { CreateJobOfferDto, UpdateJobOfferDto } from './dto/job-offer.dto.js';
import { EmploymentService } from './employment.service.js';
type AuthenticatedRequest = Request & { user?: { role: { name: string } } };
@ApiTags('employment')
@Controller('job-offers')
export class EmploymentController {
  constructor(private readonly service: EmploymentService) {}
  @Public() @Get() list(
    @Query() q: ListQueryDto,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.service.list(q, request.user);
  }
  @Public() @Get(':id') get(
    @Param('id', ParseIntPipe) id: number,
    @Req() request: AuthenticatedRequest,
  ) {
    return this.service.get(id, request.user);
  }
  @Post()
  @Roles('admin', 'editor')
  @ApiMutationSecurity()
  create(@Body() dto: CreateJobOfferDto) {
    return this.service.create(dto);
  }
  @Patch(':id')
  @Roles('admin', 'editor')
  @ApiMutationSecurity()
  update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateJobOfferDto,
  ) {
    return this.service.update(id, dto);
  }
  @Delete(':id')
  @Roles('admin', 'editor')
  @ApiMutationSecurity()
  delete(@Param('id', ParseIntPipe) id: number) {
    return this.service.delete(id);
  }
}
