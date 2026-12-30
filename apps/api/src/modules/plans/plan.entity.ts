import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

export type PlanCode = 'BASIC' | 'PREMIUM';

@Entity({ name: 'plans' })
export class Plan {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'text', unique: true })
  code: PlanCode;

  @Column({ type: 'text' })
  name: string;

  @Column({ name: 'deductible_minor', type: 'int' })
  deductibleMinor: number;

  @Column({ name: 'coverage_limit_minor', type: 'int' })
  coverageLimitMinor: number;

  @Column({ name: 'waiting_period_days', type: 'int' })
  waitingPeriodDays: number;

  @Column({ name: 'monthly_premium_minor', type: 'int' })
  monthlyPremiumMinor: number;
}
