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
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { ApiTags } from '@nestjs/swagger';
import { ApiMutationSecurity } from '../../common/decorators/api-mutation-security.decorator.js';
import { Public } from '../../common/decorators/public.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { ListQueryDto } from '../../common/dto/list-query.dto.js';
import { CreateLeadDto, UpdateLeadDto } from './dto/lead.dto.js';
import { LeadsService } from './leads.service.js';

@ApiTags('leads')
@Controller('leads')
export class LeadsController {
  constructor(private readonly service: LeadsService) {}

  @Public()
  @Post()
  @ApiMutationSecurity()
  @Throttle({ default: { limit: 10, ttl: 60_000 } })
  create(@Body() dto: CreateLeadDto) {
    return this.service.create(dto);
  }

  @Roles('admin', 'editor')
  @Get()
  list(@Query() query: ListQueryDto) {
    return this.service.list(query);
  }

  @Roles('admin', 'editor')
  @Get(':id')
  get(@Param('id', ParseIntPipe) id: number) {
    return this.service.get(id);
  }

  @Roles('admin', 'editor')
  @Patch(':id')
  @ApiMutationSecurity()
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateLeadDto) {
    return this.service.update(id, dto);
  }

  @Roles('admin', 'editor')
  @Delete(':id')
  @ApiMutationSecurity()
  delete(@Param('id', ParseIntPipe) id: number) {
    return this.service.delete(id);
  }
}
