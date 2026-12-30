import { SetMetadata } from '@nestjs/common';

export const ROLE_NAMES = 'roleNames';
export const Roles = (...roles: string[]) => SetMetadata(ROLE_NAMES, roles);
