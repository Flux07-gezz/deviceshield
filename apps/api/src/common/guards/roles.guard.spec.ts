import { jest } from '@jest/globals';
import { ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { AuthenticatedUser } from '../../modules/auth/auth.types';
import type { UserRole } from '../../modules/users/user.entity';
import { RolesGuard } from './roles.guard';

function makeContext(user?: AuthenticatedUser): ExecutionContext {
  return {
    getHandler: () => ({}),
    getClass: () => ({}),
    switchToHttp: () => ({
      getRequest: () => ({ user }),
    }),
  } as unknown as ExecutionContext;
}

describe('RolesGuard', () => {
  const makeGuard = (requiredRoles?: UserRole[]) => {
    const reflector = {
      getAllAndOverride: jest.fn().mockReturnValue(requiredRoles),
    } as unknown as Reflector;
    return new RolesGuard(reflector);
  };

  it('allows access when no @Roles() metadata is set', () => {
    const guard = makeGuard(undefined);
    expect(guard.canActivate(makeContext())).toBe(true);
  });

  it('allows access when user has a required role', () => {
    const guard = makeGuard(['ADJUSTER']);
    const user: AuthenticatedUser = {
      userId: 'u1',
      email: 'adj@deviceshield.local',
      role: 'ADJUSTER',
    };
    expect(guard.canActivate(makeContext(user))).toBe(true);
  });

  it('throws ForbiddenException when user has a different role', () => {
    const guard = makeGuard(['ADJUSTER']);
    const user: AuthenticatedUser = {
      userId: 'u2',
      email: 'cust@deviceshield.local',
      role: 'CUSTOMER',
    };
    expect(() => guard.canActivate(makeContext(user))).toThrow(
      ForbiddenException,
    );
  });

  it('throws ForbiddenException when request.user is missing', () => {
    const guard = makeGuard(['CUSTOMER']);
    expect(() => guard.canActivate(makeContext(undefined))).toThrow(
      ForbiddenException,
    );
  });
});
