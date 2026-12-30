import {
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, QueryFailedError, Repository } from 'typeorm';
import { Device } from '../devices/device.entity';
import { Enrolment } from '../devices/enrolment.entity';
import type { UserRole } from '../users/user.entity';
import { ClaimEvent } from './claim-event.entity';
import { Claim } from './claim.entity';
import { CreateClaimDto } from './dto/create-claim.dto';
import { computeClaimRequestHash } from './request-hash.util';

export interface CreateClaimResult {
  claim: Claim;
  replayed: boolean;
}

@Injectable()
export class ClaimsService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Claim)
    private readonly claimsRepo: Repository<Claim>,
  ) { }

  findByUser(userId: string): Promise<Claim[]> {
    return this.claimsRepo.find({
      where: { userId },
      order: { createdAt: 'DESC' },
    });
  }

  async findOneForUser(
    claimId: string,
    userId: string,
    role: UserRole,
  ): Promise<Claim> {
    const claim = await this.claimsRepo.findOne({
      where: { id: claimId },
      relations: { events: true },
      order: { events: { createdAt: 'ASC' } },
    });
    if (!claim) {
      throw new NotFoundException('Claim not found');
    }
    if (role !== 'ADJUSTER' && claim.userId !== userId) {
      throw new ForbiddenException('You do not have access to this claim');
    }
    return claim;
  }

  async createClaim(
    userId: string,
    idempotencyKey: string,
    dto: CreateClaimDto,
  ): Promise<CreateClaimResult> {
    const requestHash = computeClaimRequestHash(dto);

    // Helper: check if this user already submitted a claim with the same key.
    // - Same hash  => safe retry, return the original claim (`replayed: true`).
    // - Diff hash  => caller reused a key for a different claim => 409 Conflict.
    const resolveExisting = async (): Promise<CreateClaimResult | null> => {
      const existing = await this.claimsRepo.findOne({
        where: { userId, idempotencyKey },
      });
      if (!existing) return null;
      if (existing.requestHash !== requestHash) {
        throw new ConflictException(
          'Idempotency-Key was already used with a different request payload',
        );
      }
      return { claim: existing, replayed: true };
    };
    const replay = await resolveExisting();
    if (replay) {
      return replay;
    }
    try {
      const claim = await this.dataSource.transaction(async (manager) => {
        const device = await manager.findOne(Device, { where: { id: dto.deviceId, userId } })
        if (!device) {
          throw new NotFoundException('Device not found');
        }
        const enrolment = await manager.findOne(Enrolment, { where: { deviceId: device.id, status: 'ACTIVE' } })
        if (!enrolment) {
          throw new ConflictException('Device does not have an active enrollment')
        }
        const savedClaim = manager.create(Claim, {
          userId, deviceId: device.id, enrolmentId: enrolment.id,
          incidentType: dto.incidentType.trim(), description: dto.description.trim(),
          photoUrl: dto.photoUrl ?? null, claimedAmountMinor: dto.claimedAmountMinor,
          status: 'SUBMITTED', idempotencyKey, requestHash
        })
        await manager.save(savedClaim)
        const claimEvent = manager.create(ClaimEvent, {
          claimId: savedClaim.id, fromStatus: null, toStatus: 'SUBMITTED',
          actorType: 'CUSTOMER', actorId: userId, reason: 'Claim submitted'
        })
        await manager.save(claimEvent)
        return { claim: savedClaim, replayed: false }
      })
      return claim
    } catch (error) {
      if (error instanceof QueryFailedError && error.driverError?.code === '23505') {
        const raceReplay = await resolveExisting()
        if (raceReplay) {
          return raceReplay
        }
      }
      throw error;
    }
  }
}
