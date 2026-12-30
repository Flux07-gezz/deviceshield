import { Controller, Get } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { Plan } from './plan.entity';
import { PlansService } from './plans.service';

@ApiTags('plans')
@Controller('plans')
export class PlansController {
  constructor(private readonly plansService: PlansService) {}

  // Public read-only catalog of available protection plans.
  @Get()
  findAll(): Promise<Plan[]> {
    return this.plansService.findAll();
  }
}
