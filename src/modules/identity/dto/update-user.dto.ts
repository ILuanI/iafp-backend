import {
  IsBoolean,
  IsEmail,
  IsInt,
  IsString,
  MaxLength,
  MinLength,
  ValidateIf,
} from 'class-validator';
export class UpdateUserDto {
  @ValidateIf((_, value) => value !== undefined) @IsInt() roleId?: number;
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MaxLength(100)
  firstName?: string;
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MaxLength(100)
  lastName?: string;
  @ValidateIf((_, value) => value !== undefined)
  @IsEmail()
  @MaxLength(150)
  email?: string;
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MinLength(12)
  password?: string;
  @ValidateIf((_, value) => value !== undefined)
  @IsBoolean()
  isActive?: boolean;
}
