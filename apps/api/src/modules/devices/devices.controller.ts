import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../../common/decorators/current-user.decorator';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import type { AuthenticatedUser } from '../auth/auth.types';
import { Device } from './device.entity';
import {
  DevicesService,
  DeviceWithEnrolmentResponse,
} from './devices.service';
import { CreateDeviceDto } from './dto/create-device.dto';

@ApiTags('devices')
@ApiBearerAuth()
@Controller('devices')
@UseGuards(JwtAuthGuard)
export class DevicesController {
  constructor(private readonly devicesService: DevicesService) {}

  @Post()
  create(
    @CurrentUser() user: AuthenticatedUser,
    @Body() dto: CreateDeviceDto,
  ): Promise<DeviceWithEnrolmentResponse> {
    return this.devicesService.createDeviceWithEnrolment(user.userId, dto);
  }

  @Get()
  findMine(@CurrentUser() user: AuthenticatedUser): Promise<Device[]> {
    return this.devicesService.findByUser(user.userId);
  }
}
