import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { QueryFailedError } from 'typeorm';
import { UsersService } from '../users/users.service';
import { AuthResponse, JwtPayload } from './auth.types';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';

const BCRYPT_SALT_ROUNDS = 10;

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
  ) { }

  async register(dto: RegisterDto): Promise<AuthResponse> {
    const email = dto.email.trim().toLowerCase();
    const existing = await this.usersService.findByEmail(email);
    if (existing) {
      throw new ConflictException('Email is already registered');
    }

    const passwordHash = await bcrypt.hash(dto.password, BCRYPT_SALT_ROUNDS);

    let user;
    try {
      user = await this.usersService.create({
        email,
        passwordHash,
        role: 'CUSTOMER',
      });
    } catch (err) {
      // Handle race condition where two concurrent signups pass findByEmail() together.
      const pgCode =
        err instanceof QueryFailedError
          ? (err.driverError as { code?: string })?.code
          : undefined;
      if (pgCode === '23505') {
        throw new ConflictException('Email is already registered');
      }
      throw err;
    }

    return this.buildAuthResponse(user.id, user.email, user.role);
  }

  async login(dto: LoginDto): Promise<AuthResponse> {
    const email = dto.email.trim().toLowerCase();
    const user = await this.usersService.findByEmail(email);
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const passwordMatches = await bcrypt.compare(
      dto.password,
      user.passwordHash,
    );
    if (!passwordMatches) {
      throw new UnauthorizedException('Invalid credentials');
    }

    return this.buildAuthResponse(user.id, user.email, user.role);
  }

  private async buildAuthResponse(
    id: string,
    email: string,
    role: 'CUSTOMER' | 'ADJUSTER',
  ): Promise<AuthResponse> {
    const payload: JwtPayload = { sub: id, email, role };
    const accessToken = await this.jwtService.signAsync(payload);
    return {
      accessToken,
      user: { id, email, role },
    };
  }
}
