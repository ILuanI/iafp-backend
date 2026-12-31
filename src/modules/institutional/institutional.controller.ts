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
import {
  CreateInstitutionDto,
  CreateResolutionDto,
  UpdateInstitutionDto,
  UpdateResolutionDto,
} from './dto/institutional.dto.js';
import { InstitutionalService } from './institutional.service.js';
@ApiTags('institutional')
@Controller()
export class InstitutionalController {
  constructor(private readonly service: InstitutionalService) {}
  @Public() @Get('institutions') institutions(@Query() q: ListQueryDto) {
    return this.service.listInstitutions(q);
  }
  @Public() @Get('institutions/:id') institution(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.service.getInstitution(id);
  }
  @Post('institutions')
  @Roles('admin')
  @ApiMutationSecurity()
  createInstitution(@Body() dto: CreateInstitutionDto) {
    return this.service.createInstitution(dto);
  }
  @Patch('institutions/:id')
  @Roles('admin')
  @ApiMutationSecurity()
  updateInstitution(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateInstitutionDto,
  ) {
    return this.service.updateInstitution(id, dto);
  }
  @Delete('institutions/:id')
  @Roles('admin')
  @ApiMutationSecurity()
  deleteInstitution(@Param('id', ParseIntPipe) id: number) {
    return this.service.deleteInstitution(id);
  }
  @Public() @Get('resolutions') resolutions(@Query() q: ListQueryDto) {
    return this.service.listResolutions(q);
  }
  @Public() @Get('resolutions/:id') resolution(
    @Param('id', ParseIntPipe) id: number,
  ) {
    return this.service.getResolution(id);
  }
  @Post('resolutions')
  @Roles('admin')
  @ApiMutationSecurity()
  createResolution(@Body() dto: CreateResolutionDto) {
    return this.service.createResolution(dto);
  }
  @Patch('resolutions/:id')
  @Roles('admin')
  @ApiMutationSecurity()
  updateResolution(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateResolutionDto,
  ) {
    return this.service.updateResolution(id, dto);
  }
  @Delete('resolutions/:id')
  @Roles('admin')
  @ApiMutationSecurity()
  deleteResolution(@Param('id', ParseIntPipe) id: number) {
    return this.service.deleteResolution(id);
  }
}
