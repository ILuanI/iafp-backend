import {
  IsEmail,
  IsEnum,
  IsInt,
  IsString,
  Matches,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import { LeadModality } from '../entities/lead.entity.js';

export class CreateLeadDto {
  @IsString() @MaxLength(100) firstName: string;
  @IsString() @MaxLength(100) lastName: string;
  @IsString() @MaxLength(20) phone: string;
  @IsString() @Matches(/^\d{8}$/, { message: 'dni must contain exactly 8 digits' }) dni: string;
  @IsString() @MaxLength(100) city: string;
  @IsEnum(LeadModality) modality: LeadModality;
  @IsInt() programId: number;
  @IsEmail() @MaxLength(150) email: string;
}

export class UpdateLeadDto {
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MaxLength(100)
  firstName?: string;
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MaxLength(100)
  lastName?: string;
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MaxLength(20)
  phone?: string;
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @Matches(/^\d{8}$/, { message: 'dni must contain exactly 8 digits' })
  dni?: string;
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MaxLength(100)
  city?: string;
  @ValidateIf((_, value) => value !== undefined)
  @IsEnum(LeadModality)
  modality?: LeadModality;
  @ValidateIf((_, value) => value !== undefined)
  @IsInt()
  programId?: number;
  @ValidateIf((_, value) => value !== undefined)
  @IsEmail()
  @MaxLength(150)
  email?: string;
}
