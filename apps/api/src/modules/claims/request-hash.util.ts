import { createHash } from 'node:crypto';
import type { CreateClaimDto } from './dto/create-claim.dto';

// Builds a deterministic SHA-256 fingerprint of a claim request payload.
// Fixed property order guarantees `{ a: 1, b: 2 }` and `{ b: 2, a: 1 }` hash identically.
export function computeClaimRequestHash(dto: CreateClaimDto): string {
  const canonical = JSON.stringify({
    deviceId: dto.deviceId,
    incidentType: dto.incidentType.trim(),
    description: dto.description.trim(),
    photoUrl: dto.photoUrl ?? null,
    claimedAmountMinor: dto.claimedAmountMinor,
  });

  return createHash('sha256').update(canonical).digest('hex');
}
