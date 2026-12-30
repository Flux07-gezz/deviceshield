import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Claim, type ClaimStatus } from './claim.entity';

export type ClaimActorType = 'SYSTEM' | 'CUSTOMER' | 'ADJUSTER';

// Append-only audit log of every status transition for a claim.
@Entity({ name: 'claim_events' })
@Index('idx_claim_events_claim_created', ['claimId', 'createdAt'])
export class ClaimEvent {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'claim_id', type: 'uuid' })
  claimId: string;

  @Column({ name: 'from_status', type: 'text', nullable: true })
  fromStatus: ClaimStatus | null;

  @Column({ name: 'to_status', type: 'text' })
  toStatus: ClaimStatus;

  @Column({ name: 'actor_type', type: 'text' })
  actorType: ClaimActorType;

  @Column({ name: 'actor_id', type: 'uuid', nullable: true })
  actorId: string | null;

  @Column({ type: 'text', nullable: true })
  reason: string | null;

  @Column({ type: 'jsonb', default: () => "'{}'::jsonb" })
  metadata: Record<string, unknown>;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @ManyToOne(() => Claim, (claim) => claim.events)
  @JoinColumn({ name: 'claim_id' })
  claim: Relation<Claim>;
}
