import {
  IsDateString,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import { InstitutionType } from '../entities/institution.entity.js';
export class CreateInstitutionDto {
  @IsString() @MaxLength(150) name: string;
  @IsEnum(InstitutionType) type: InstitutionType;
  @IsOptional() @IsString() logoUrl?: string;
  @IsOptional() @IsString() website?: string;
}
export class UpdateInstitutionDto {
  @ValidateIf((_, v) => v !== undefined)
  @IsString()
  @MaxLength(150)
  name?: string;
  @ValidateIf((_, v) => v !== undefined)
  @IsEnum(InstitutionType)
  type?: InstitutionType;
  @ValidateIf((_, v) => v !== undefined) @IsString() logoUrl?: string | null;
  @ValidateIf((_, v) => v !== undefined) @IsString() website?: string | null;
}
export class CreateResolutionDto {
  @IsInt() institutionId: number;
  @IsString() @MaxLength(50) number: string;
  @IsDateString() issueDate: string;
  @IsOptional() @IsString() fileUrl?: string;
}
export class UpdateResolutionDto {
  @ValidateIf((_, v) => v !== undefined) @IsInt() institutionId?: number;
  @ValidateIf((_, v) => v !== undefined)
  @IsString()
  @MaxLength(50)
  number?: string;
  @ValidateIf((_, v) => v !== undefined) @IsDateString() issueDate?: string;
  @ValidateIf((_, v) => v !== undefined) @IsString() fileUrl?: string | null;
}
