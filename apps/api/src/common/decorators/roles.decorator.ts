import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../../modules/users/user.entity';

export const ROLES_KEY = 'roles';

// Usage: @Roles('ADJUSTER') or @Roles('CUSTOMER', 'ADJUSTER')
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);
