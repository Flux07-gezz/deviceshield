import { jest } from '@jest/globals';
import { ConflictException } from '@nestjs/common';
import { DataSource, QueryFailedError, Repository } from 'typeorm';
import type { Claim } from './claim.entity';
import { ClaimsService } from './claims.service';
import type { CreateClaimDto } from './dto/create-claim.dto';
import { computeClaimRequestHash } from './request-hash.util';

const sampleDto: CreateClaimDto = {
  deviceId: '11111111-1111-1111-1111-111111111111',
  incidentType: 'SCREEN_DAMAGE',
  description: 'Dropped phone on stairs and cracked the display',
  claimedAmountMinor: 1200000,
};

function makeService() {
  const claimsRepo = {
    findOne: jest.fn<Repository<Claim>['findOne']>(),
    find: jest.fn<Repository<Claim>['find']>(),
  };
  const dataSource = {
    transaction: jest.fn<DataSource['transaction']>(),
  };
  const service = new ClaimsService(
    dataSource as unknown as DataSource,
    claimsRepo as unknown as Repository<Claim>,
  );
  return { service, claimsRepo, dataSource };
}

describe('computeClaimRequestHash', () => {
  it('produces the same SHA-256 hash regardless of key order', () => {
    const reordered = {
      claimedAmountMinor: sampleDto.claimedAmountMinor,
      description: sampleDto.description,
      incidentType: sampleDto.incidentType,
      deviceId: sampleDto.deviceId,
    };
    expect(computeClaimRequestHash(reordered)).toBe(
      computeClaimRequestHash(sampleDto),
    );
  });
});

describe('ClaimsService idempotency', () => {
  it('replays the original claim without starting a transaction when hash matches', async () => {
    const { service, claimsRepo, dataSource } = makeService();
    const existing = {
      id: 'claim-1',
      requestHash: computeClaimRequestHash(sampleDto),
    } as Claim;
    claimsRepo.findOne.mockResolvedValueOnce(existing);

    const result = await service.createClaim('user-1', 'key-1', sampleDto);

    expect(result).toEqual({ claim: existing, replayed: true });
    expect(dataSource.transaction).not.toHaveBeenCalled();
  });

  it('throws ConflictException when same key is reused with a different payload', async () => {
    const { service, claimsRepo, dataSource } = makeService();
    const existing = {
      id: 'claim-1',
      requestHash: 'different-hash',
    } as Claim;
    claimsRepo.findOne.mockResolvedValueOnce(existing);
    await expect(
      service.createClaim('user-1', 'key-1', sampleDto),
    ).rejects.toThrow(ConflictException);
    expect(dataSource.transaction).not.toHaveBeenCalled();
  });

  it('recovers from a Postgres 23505 race condition by replaying the winning claim', async () => {
    const { service, claimsRepo, dataSource } = makeService();
    const existing = {
      id: 'claim-1',
      requestHash: computeClaimRequestHash(sampleDto),
    } as Claim;
    claimsRepo.findOne.mockResolvedValueOnce(null);
    claimsRepo.findOne.mockResolvedValueOnce(existing);
    dataSource.transaction.mockRejectedValueOnce(
      new QueryFailedError('INSERT ...', [], { code: '23505' } as never),
    );

    const result = await service.createClaim('user-1', 'key-1', sampleDto);

    expect(result).toEqual({ claim: existing, replayed: true });
    expect(dataSource.transaction).toHaveBeenCalledTimes(1);
    expect(claimsRepo.findOne).toHaveBeenCalledTimes(2);
  });
});
