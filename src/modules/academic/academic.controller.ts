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
import { ApiMutationSecurity } from '../../common/decorators/api-mutation-security.decorator.js';
import { Public } from '../../common/decorators/public.decorator.js';
import { Roles } from '../../common/decorators/roles.decorator.js';
import { ListQueryDto } from '../../common/dto/list-query.dto.js';
import { AcademicService } from './academic.service.js';
import {
  CreateAreaDto,
  CreateCourseModuleDto,
  CreateProgramDto,
  UpdateAreaDto,
  UpdateCourseModuleDto,
  UpdateProgramDto,
} from './dto/academic.dto.js';
@ApiTags('academic')
@Controller()
export class AcademicController {
  constructor(private readonly service: AcademicService) {}
  @Public() @Get('areas') areas(@Query() q: ListQueryDto) {
    return this.service.listAreas(q);
  }
  @Public() @Get('areas/:id') area(@Param('id', ParseIntPipe) id: number) {
    return this.service.getArea(id);
  }
  @Post('areas')
  @Roles('admin', 'editor')
  @ApiMutationSecurity()
  createArea(@Body() dto: CreateAreaDto) {
    return this.service.createArea(dto);
  }
  @Patch('areas/:id')
  @Roles('admin', 'editor')
  @ApiMutationSecurity()
  updateArea(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateAreaDto,
  ) {
    return this.service.updateArea(id, dto);
  }
  @Delete('areas/:id')
  @Roles('admin', 'editor')
  @ApiMutationSecurity()
  deleteArea(@Param('id', ParseIntPipe) id: number) {
    return this.service.deleteArea(id);
  }
  @Public() @Get('programs') programs(
    @Query() q: ListQueryDto,
    @Query('areaId', new ParseIntPipe({ optional: true })) areaId?: number,
  ) {
    return this.service.listPrograms(q, areaId);
  }
  @Public() @Get('programs/:id') program(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.service.getProgram(id);
  }
  @Post('programs')
  @Roles('admin', 'editor')
  @ApiMutationSecurity()
  createProgram(@Body() dto: CreateProgramDto) {
    return this.service.createProgram(dto);
  }
  @Patch('programs/:id')
  @Roles('admin', 'editor')
  @ApiMutationSecurity()
  updateProgram(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProgramDto,
  ) {
    return this.service.updateProgram(id, dto);
  }
  @Delete('programs/:id')
  @Roles('admin', 'editor')
  @ApiMutationSecurity()
  deleteProgram(@Param('id', ParseIntPipe) id: number) {
    return this.service.deleteProgram(id);
  }
  @Public() @Get('modules') modules(
    @Query() q: ListQueryDto,
    @Query('programId', new ParseIntPipe({ optional: true }))
    programId?: number,
  ) {
    return this.service.listModules(q, programId);
  }
  @Public() @Get('modules/:id') courseModule(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.service.getModule(id);
  }
  @Post('modules')
  @Roles('admin', 'editor')
  @ApiMutationSecurity()
  createModule(@Body() dto: CreateCourseModuleDto) {
    return this.service.createModule(dto);
  }
  @Patch('modules/:id')
  @Roles('admin', 'editor')
  @ApiMutationSecurity()
  updateModule(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateCourseModuleDto,
  ) {
    return this.service.updateModule(id, dto);
  }
  @Delete('modules/:id')
  @Roles('admin', 'editor')
  @ApiMutationSecurity()
  deleteModule(@Param('id', ParseIntPipe) id: number) {
    return this.service.deleteModule(id);
  }
}
