import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
  type Relation,
} from 'typeorm';
import { Plan } from '../plans/plan.entity';
import { Device } from './device.entity';

export type EnrolmentStatus = 'ACTIVE' | 'CANCELLED';

@Entity({ name: 'enrolments' })
export class Enrolment {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'device_id', type: 'uuid' })
  deviceId: string;

  @Column({ name: 'plan_id', type: 'uuid' })
  planId: string;

  @Column({
    name: 'started_at',
    type: 'timestamptz',
    default: () => 'now()',
  })
  startedAt: Date;

  @Column({ type: 'text' })
  status: EnrolmentStatus;

  @ManyToOne(() => Device, (device) => device.enrolments)
  @JoinColumn({ name: 'device_id' })
  device: Relation<Device>;

  @ManyToOne(() => Plan)
  @JoinColumn({ name: 'plan_id' })
  plan: Relation<Plan>;
}
