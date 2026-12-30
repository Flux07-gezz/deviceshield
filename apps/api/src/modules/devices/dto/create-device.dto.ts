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
  @IsString()
  @MinLength(2)
  model: string;

  // Standard IMEI is 15 digits.
  @IsString()
  @Matches(/^\d{15}$/, { message: 'imei must be exactly 15 digits' })
  imei: string;

  // Money is always stored as integer minor units (paise).
  @IsInt()
  @Min(1)
  declaredValueMinor: number;

  @IsDateString()
  purchaseDate: string;

  @IsIn(['BASIC', 'PREMIUM'])
  planCode: PlanCode;
}
