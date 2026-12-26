import { Injectable } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

// Runs JwtStrategy: rejects missing/invalid/expired Bearer tokens with 401
// and populates `request.user` with AuthenticatedUser.
@Injectable()
export class JwtAuthGuard extends AuthGuard('jwt') {}
