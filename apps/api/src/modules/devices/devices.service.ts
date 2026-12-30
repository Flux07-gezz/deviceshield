import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { DataSource, QueryFailedError, Repository } from 'typeorm';
import { Plan } from '../plans/plan.entity';
import { Device } from './device.entity';
import { CreateDeviceDto } from './dto/create-device.dto';
import { Enrolment } from './enrolment.entity';

export interface DeviceWithEnrolmentResponse {
  device: Device;
  enrolment: Enrolment;
  plan: Plan;
}

@Injectable()
export class DevicesService {
  constructor(
    private readonly dataSource: DataSource,
    @InjectRepository(Device)
    private readonly devicesRepo: Repository<Device>,
  ) { }

  findByUser(userId: string): Promise<Device[]> {
    return this.devicesRepo.find({
      where: { userId },
      relations: { enrolments: { plan: true } },
      order: { createdAt: 'DESC' },
    });
  }

  async createDeviceWithEnrolment(
    userId: string,
    dto: CreateDeviceDto,
  ): Promise<DeviceWithEnrolmentResponse> {
    return this.dataSource.transaction(async (manager) => {
      const plan = await manager.findOne(Plan, { where: { code: dto.planCode } });
      if (!plan) {
        throw new NotFoundException('Plan not found');
      }
      const device = await manager.create(Device, {
        userId, model: dto.model.trim(),
        imei: dto.imei, declaredValueMinor: dto.declaredValueMinor, purchaseDate: dto.purchaseDate
      })
      let savedDevice: Device;
      try {
        savedDevice = await manager.save(device)
      } catch (error) {
        const pgCode = error instanceof QueryFailedError ? (error.driverError as { code?: string })?.code : undefined;

        if (pgCode === '23505') {
          throw new ConflictException('Device with this IMEI is already registered')
        }
        throw error;
      }

      const enrolment = manager.create(Enrolment, { deviceId: savedDevice.id, planId: plan.id, status: "ACTIVE" })
      let savedEnrolment = await manager.save(enrolment)


      return { device: savedDevice, enrolment: savedEnrolment, plan }
    })
  }
}
