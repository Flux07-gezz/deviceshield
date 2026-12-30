import {
  IsInt,
  IsOptional,
  IsString,
  IsUrl,
  IsUUID,
  Min,
  MinLength,
} from 'class-validator';

export class CreateClaimDto {
  @IsUUID()
  deviceId: string;

  @IsString()
  @MinLength(2)
  incidentType: string;

  @IsString()
  @MinLength(10)
  description: string;

  @IsOptional()
  @IsUrl()
  photoUrl?: string;

  // Money is always stored as integer minor units (paise).
  @IsInt()
  @Min(1)
  claimedAmountMinor: number;
}
