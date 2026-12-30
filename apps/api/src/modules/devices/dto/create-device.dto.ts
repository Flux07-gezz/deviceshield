import { ApiProperty } from '@nestjs/swagger';
import {
  IsDateString,
  IsIn,
  IsInt,
  IsString,
  Matches,
  Min,
  MinLength,
} from 'class-validator';
import type { PlanCode } from '../../plans/plan.entity';

export class CreateDeviceDto {
  @ApiProperty({ example: 'Pixel 9 Pro' })
  @IsString()
  @MinLength(2)
  model: string;

  // Standard IMEI is 15 digits.
  @ApiProperty({ example: '356789012345678' })
  @IsString()
  @Matches(/^\d{15}$/, { message: 'imei must be exactly 15 digits' })
  imei: string;

  // Money is always stored as integer minor units (paise).
  @ApiProperty({ example: 8999900, description: 'Declared value in paise' })
  @IsInt()
  @Min(1)
  declaredValueMinor: number;

  @ApiProperty({ example: '2026-10-01' })
  @IsDateString()
  purchaseDate: string;

  @ApiProperty({ enum: ['BASIC', 'PREMIUM'], example: 'BASIC' })
  @IsIn(['BASIC', 'PREMIUM'])
  planCode: PlanCode;
}
