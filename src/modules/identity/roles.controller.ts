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
import { ApiTags } from '@nestjs/swagger';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { ListQueryDto } from '../../common/dto/list-query.dto.js';
import { CreateRoleDto, UpdateRoleDto } from './dto/role.dto.js';
import { RolesService } from './roles.service.js';
import { ApiMutationSecurity } from '../../common/decorators/api-mutation-security.decorator.js';

@ApiTags('roles')
@Roles('admin')
@Controller('roles')
export class RolesController {
  constructor(private readonly roles: RolesService) {}
  @Get() list(@Query() query: ListQueryDto) {
    return this.roles.list(query);
  }
  @Get(':id') get(@Param('id', ParseIntPipe) id: number) {
    return this.roles.get(id);
  }
  @Post()
  @ApiMutationSecurity()
  create(@Body() dto: CreateRoleDto) {
    return this.roles.create(dto);
  }
  @Patch(':id')
  @ApiMutationSecurity()
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateRoleDto) {
    return this.roles.update(id, dto);
  }
  @Delete(':id')
  @ApiMutationSecurity()
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.roles.remove(id);
  }
}
