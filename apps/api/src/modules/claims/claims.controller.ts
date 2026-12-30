import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Headers,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Post,
  Res,
  UseGuards,
} from '@nestjs/common';
import { ApiBearerAuth, ApiHeader, ApiTags } from '@nestjs/swagger';
import type { Response } from 'express';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import type { AuthenticatedUser } from '../auth/auth.types';
import { Claim } from './claim.entity';
import { ClaimsService } from './claims.service';
import { CreateClaimDto } from './dto/create-claim.dto';

@ApiTags('claims')
@ApiBearerAuth()
@Controller('claims')
@UseGuards(JwtAuthGuard)
export class ClaimsController {
  constructor(private readonly claimsService: ClaimsService) {}

  @Post()
  @ApiHeader({
    name: 'Idempotency-Key',
    description: 'Unique key per claim submission for safe retries',
    required: true,
  })
  async create(
    @CurrentUser() user: AuthenticatedUser,
    @Headers('idempotency-key') rawKey: string | undefined,
    @Body() dto: CreateClaimDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<Claim> {
    const idempotencyKey = rawKey?.trim();
    if (!idempotencyKey) {
      throw new BadRequestException('Idempotency-Key header is required');
    }

    const { claim, replayed } = await this.claimsService.createClaim(
      user.userId,
      idempotencyKey,
      dto,
    );

    // 201 Created for a new claim, 200 OK when safely replaying an existing one.
    res.status(replayed ? HttpStatus.OK : HttpStatus.CREATED);
    return claim;
  }

  @Get()
  findMine(@CurrentUser() user: AuthenticatedUser): Promise<Claim[]> {
    return this.claimsService.findByUser(user.userId);
  }

  @Get(':id')
  findOne(
    @Param('id', ParseUUIDPipe) id: string,
    @CurrentUser() user: AuthenticatedUser,
  ): Promise<Claim> {
    return this.claimsService.findOneForUser(id, user.userId, user.role);
  }
}
