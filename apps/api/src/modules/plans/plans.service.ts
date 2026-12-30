import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Plan, PlanCode } from './plan.entity';

@Injectable()
export class PlansService {
  constructor(
    @InjectRepository(Plan)
    private readonly plansRepo: Repository<Plan>,
  ) {}

  findAll(): Promise<Plan[]> {
    return this.plansRepo.find({ order: { monthlyPremiumMinor: 'ASC' } });
  }

  findByCode(code: PlanCode): Promise<Plan | null> {
    return this.plansRepo.findOne({ where: { code } });
  }

  findById(id: string): Promise<Plan | null> {
    return this.plansRepo.findOne({ where: { id } });
  }
}
