import { SetMetadata } from '@nestjs/common';
import { RoleEnum } from '../constants/role.constant';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: RoleEnum[]) => SetMetadata(ROLES_KEY, roles);
