import {
  Column,
  CreateDateColumn,
  Entity,
  Index,
  OneToMany,
  PrimaryGeneratedColumn,
  type Relation,
  Unique,
} from 'typeorm';
import { Enrolment } from './enrolment.entity';

@Entity({ name: 'devices' })
@Unique('uq_devices_user_imei', ['userId', 'imei'])
export class Device {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'user_id', type: 'uuid' })
  userId: string;

  @Column({ type: 'text' })
  model: string;

  // Plain (non-unique) index so cross-account IMEI fraud detection stays fast.
  @Index('idx_devices_imei')
  @Column({ type: 'text' })
  imei: string;

  @Column({ name: 'declared_value_minor', type: 'int' })
  declaredValueMinor: number;

  @Column({ name: 'purchase_date', type: 'date' })
  purchaseDate: string;

  @CreateDateColumn({ name: 'created_at', type: 'timestamptz' })
  createdAt: Date;

  @OneToMany(() => Enrolment, (enrolment) => enrolment.device)
  enrolments: Relation<Enrolment>[];
}
