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
import { CreateUserDto } from './dto/create-user.dto.js';
import { UpdateUserDto } from './dto/update-user.dto.js';
import { UsersService } from './users.service.js';
import { ApiMutationSecurity } from '../../common/decorators/api-mutation-security.decorator.js';

@ApiTags('users')
@Roles('admin')
@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}
  @Get() list(@Query() query: ListQueryDto) {
    return this.users.list(query);
  }
  @Get(':id') get(@Param('id', ParseIntPipe) id: number) {
    return this.users.get(id);
  }
  @Post()
  @ApiMutationSecurity()
  create(@Body() dto: CreateUserDto) {
    return this.users.create(dto);
  }
  @Patch(':id')
  @ApiMutationSecurity()
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateUserDto) {
    return this.users.update(id, dto);
  }
  @Delete(':id')
  @ApiMutationSecurity()
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.users.remove(id);
  }
}
