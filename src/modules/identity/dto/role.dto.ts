import { IsOptional, IsString, MaxLength, ValidateIf } from 'class-validator';
export class CreateRoleDto {
  @IsString() @MaxLength(50) name: string;
  @IsOptional() @IsString() description?: string;
}
export class UpdateRoleDto {
  @ValidateIf((_, value) => value !== undefined)
  @IsString()
  @MaxLength(50)
  name?: string;
  @ValidateIf((_, value) => value !== undefined) @IsString() description?:
    string | null;
}
