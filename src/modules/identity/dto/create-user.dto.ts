import {
  IsBoolean,
  IsEmail,
  IsInt,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
export class CreateUserDto {
  @IsInt() roleId: number;
  @IsString() @MaxLength(100) firstName: string;
  @IsString() @MaxLength(100) lastName: string;
  @IsEmail() @MaxLength(150) email: string;
  @IsString() @MinLength(12) password: string;
  @IsBoolean() isActive = true;
}
