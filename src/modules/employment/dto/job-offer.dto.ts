import {
  IsBoolean,
  IsDateString,
  IsInt,
  IsObject,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import { IsHttpUrl } from '../../../common/decorators/is-http-url.decorator.js';
export class CreateJobOfferDto {
  @IsInt() institutionId: number;
  @IsOptional() @IsInt() programId?: number;
  @IsString() @MaxLength(150) name: string;
  @IsOptional() @IsHttpUrl() imageUrl?: string;
  @IsString() description: string;
  @IsOptional() @IsObject() requirements?: Record<string, unknown>;
  @IsOptional() @IsObject() responsibilities?: Record<string, unknown>;
  @IsOptional() @IsString() @MaxLength(200) location?: string;
  @IsInt() @Min(1) @Max(32767) vacancies: number;
  @IsDateString() publishedDate: string;
  @IsOptional() @IsDateString() closingDate?: string;
  @IsOptional() @IsBoolean() isActive = false;
}
export class UpdateJobOfferDto {
  @ValidateIf((_, v) => v !== undefined) @IsInt() institutionId?: number;
  @ValidateIf((_, v) => v !== undefined && v !== null) @IsInt() programId?: number | null;
  @ValidateIf((_, v) => v !== undefined)
  @IsString()
  @MaxLength(150)
  name?: string;
  @ValidateIf((_, v) => v !== undefined && v !== null) @IsHttpUrl() imageUrl?:
    | string
    | null;
  @ValidateIf((_, v) => v !== undefined) @IsString() description?: string;
  @ValidateIf((_, v) => v !== undefined) @IsObject() requirements?: Record<
    string,
    unknown
  >;
  @ValidateIf((_, v) => v !== undefined) @IsObject() responsibilities?: Record<
    string,
    unknown
  >;
  @ValidateIf((_, v) => v !== undefined && v !== null) @IsString() @MaxLength(200) location?:
    string | null;
  @ValidateIf((_, v) => v !== undefined)
  @IsInt()
  @Min(1)
  @Max(32767)
  vacancies?: number;
  @ValidateIf((_, v) => v !== undefined) @IsDateString() publishedDate?: string;
  @ValidateIf((_, v) => v !== undefined && v !== null) @IsDateString() closingDate?:
    string | null;
  @ValidateIf((_, v) => v !== undefined) @IsBoolean() isActive?: boolean;
}
