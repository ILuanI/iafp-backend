import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import { IsHttpUrl } from '../../../common/decorators/is-http-url.decorator.js';
import { ProgramModality, ProgramType } from '../entities/program.entity.js';
export class CreateAreaDto {
  @IsString() @MaxLength(100) name: string;
  @IsOptional() @IsString() description?: string;
}
export class UpdateAreaDto {
  @ValidateIf((_, v) => v !== undefined)
  @IsString()
  @MaxLength(100)
  name?: string;
  @ValidateIf((_, v) => v !== undefined) @IsString() description?:
    string | null;
}
export class CreateProgramDto {
  @IsInt() areaId: number;
  @IsString() @MaxLength(150) name: string;
  @IsString() @MaxLength(180) slug: string;
  @IsOptional() @IsString() description?: string;
  @IsOptional() @IsHttpUrl() imageUrl?: string;
  @IsEnum(ProgramType) type: ProgramType;
  @IsEnum(ProgramModality) modality: ProgramModality;
}
export class UpdateProgramDto {
  @ValidateIf((_, v) => v !== undefined) @IsInt() areaId?: number;
  @ValidateIf((_, v) => v !== undefined)
  @IsString()
  @MaxLength(150)
  name?: string;
  @ValidateIf((_, v) => v !== undefined)
  @IsString()
  @MaxLength(180)
  slug?: string;
  @ValidateIf((_, v) => v !== undefined) @IsString() description?:
    string | null;
  @ValidateIf((_, v) => v !== undefined && v !== null) @IsHttpUrl() imageUrl?: string | null;
  @ValidateIf((_, v) => v !== undefined)
  @IsEnum(ProgramType)
  type?: ProgramType;
  @ValidateIf((_, v) => v !== undefined)
  @IsEnum(ProgramModality)
  modality?: ProgramModality;
}
export class CreateCourseModuleDto {
  @IsInt() programId: number;
  @IsString() @MaxLength(150) name: string;
  @IsOptional() @IsString() description?: string;
}
export class UpdateCourseModuleDto {
  @ValidateIf((_, v) => v !== undefined) @IsInt() programId?: number;
  @ValidateIf((_, v) => v !== undefined)
  @IsString()
  @MaxLength(150)
  name?: string;
  @ValidateIf((_, v) => v !== undefined) @IsString() description?:
    string | null;
}
