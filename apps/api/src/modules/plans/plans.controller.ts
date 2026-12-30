import { Controller, Get } from '@nestjs/common';
import { Plan } from './plan.entity';
import { PlansService } from './plans.service';

@Controller('plans')
export class PlansController {
  constructor(private readonly plansService: PlansService) {}

  // Public read-only catalog of available protection plans.
  @Get()
  findAll(): Promise<Plan[]> {
    return this.plansService.findAll();
  }
}
