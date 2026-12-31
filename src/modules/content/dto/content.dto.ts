import {
  IsArray,
  IsBoolean,
  IsDateString,
  IsDefined,
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { Type } from 'class-transformer';
import { IsHttpUrl } from '../../../common/decorators/is-http-url.decorator.js';
import { MediaType } from '../entities/media-file.entity.js';

export class CreateMediaFileDto {
  @IsEnum(MediaType) type: MediaType;
  @IsHttpUrl() url: string;
  @IsOptional() @IsString() @MaxLength(200) description?: string;
  @IsOptional() @IsInt() @Min(0) @Max(32767) sortOrder = 0;
}
export class UpdateMediaResourceDto {
  @ValidateIf((_, value) => value !== undefined)
  @IsEnum(MediaType)
  type?: MediaType;
  @ValidateIf((_, value) => value !== undefined) @IsHttpUrl() url?: string;
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MaxLength(200)
  description?: string | null;
  @ValidateIf((_, value) => value !== undefined)
  @IsInt()
  @Min(0)
  @Max(32767)
  sortOrder?: number;
}
export class CreateNewsDetailDto {
  @IsString() content: string;
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateMediaFileDto)
  mediaFiles?: CreateMediaFileDto[];
}
export class CreateNewsDto {
  @IsString() @MaxLength(200) title: string;
  @IsString() @MaxLength(220) slug: string;
  @IsString() @MaxLength(300) summary: string;
  @IsOptional() @IsString() @MaxLength(80) category?: string;
  @IsOptional() @IsHttpUrl() imageUrl?: string;
  @IsOptional() @IsHttpUrl() facebookUrl?: string;
  @IsOptional() @IsDateString() publishedAt?: string;
  @IsOptional() @IsBoolean() isPublished = false;
  @IsDefined()
  @ValidateNested()
  @Type(() => CreateNewsDetailDto)
  detail: CreateNewsDetailDto;
}
export class UpdateNewsDetailDto {
  @ValidateIf((_, value) => value !== undefined) @IsString() content?: string;
  @ValidateIf((_, value) => value !== undefined)
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => CreateMediaFileDto)
  mediaFiles?: CreateMediaFileDto[];
}
export class UpdateNewsDto {
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MaxLength(200)
  title?: string;
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MaxLength(220)
  slug?: string;
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MaxLength(300)
  summary?: string;
  @ValidateIf((_, value) => value !== undefined && value !== null)
  @IsString()
  @MaxLength(80)
  category?: string | null;
  @ValidateIf((_, value) => value !== undefined && value !== null) @IsHttpUrl() imageUrl?:
    string | null;
  @ValidateIf((_, value) => value !== undefined && value !== null) @IsHttpUrl() facebookUrl?:
    string | null;
  @ValidateIf((_, value) => value !== undefined && value !== null) @IsDateString() publishedAt?:
    string | null;
  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  isPublished?: boolean;
  @ValidateIf((_, value) => value !== undefined)
  @ValidateNested()
  @Type(() => UpdateNewsDetailDto)
  detail?: UpdateNewsDetailDto;
}
export class CreateNewsDetailResourceDto {
  @IsInt() newsId: number;
  @IsString() content: string;
}
export class CreateMediaResourceDto extends CreateMediaFileDto {
  @IsInt() newsDetailId: number;
}
export class UpdateNewsDetailResourceDto {
  @ValidateIf((_, value) => value !== undefined) @IsString() content?: string;
}
export class CreateReviewDto {
  @IsString() @MaxLength(100) author: string;
  @IsString() comment: string;
  @IsOptional() @IsHttpUrl() photoUrl?: string;
  @IsOptional() @IsBoolean() isPublished = false;
}
export class UpdateReviewDto {
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MaxLength(100)
  author?: string;
  @ValidateIf((_, value) => value !== undefined) @IsString() comment?: string;
  @ValidateIf((_, value) => value !== undefined && value !== null) @IsHttpUrl() photoUrl?:
    string | null;
  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  isPublished?: boolean;
}
