import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
  Unique,
  UpdateDateColumn,
} from 'typeorm';
import { ClaimEvent } from './claim-event.entity';

export type ClaimStatus =
  | 'SUBMITTED'
  | 'UNDER_REVIEW'
  | 'APPROVED'
  | 'REJECTED'
  | 'REPAIR_IN_PROGRESS'
  | 'COMPLETED'
  | 'FLAGGED';

@Entity({ name: 'claims' })
@Unique('uq_claims_user_idempotency_key', ['userId', 'idempotencyKey'])
@Index('idx_claims_status_risk_score', ['status', 'riskScore'])
export class Claim {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Index('idx_claims_user_id')
  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @Column({ name: 'device_id', type: 'uuid' })
  deviceId: string;

  @Column({ name: 'enrolment_id', type: 'uuid' })
  enrolmentId: string;

  @Column({ name: 'incident_type', type: 'text' })
  incidentType: string;

  @Column({ type: 'text' })
  description: string;

  @Column({ name: 'photo_url', type: 'text', nullable: true })
  photoUrl: string | null;

  @Column({ name: 'claimed_amount_minor', type: 'int' })
  claimedAmountMinor: number;

  @Column({ type: 'text' })
  status: ClaimStatus;

  @Column({ type: 'int', default: 1 })
  version: number;

  @Column({ name: 'risk_score', type: 'int', nullable: true })
  riskScore: number | null;

  @Column({ name: 'risk_level', type: 'text', nullable: true })
  riskLevel: string | null;

  @Column({ name: 'payout_minor', type: 'int', nullable: true })
  payoutMinor: number | null;

  @Column({ name: 'idempotency_key', type: 'text' })
  idempotencyKey: string;

  @Column({ name: 'request_hash', type: 'text' })
  requestHash: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @UpdateDateColumn({ name: 'updated_at', type: 'timestamptz' })
  updatedAt: Date;

  @OneToMany(() => ClaimEvent, (event) => event.claim)
  events: Relation<ClaimEvent>[];
}
