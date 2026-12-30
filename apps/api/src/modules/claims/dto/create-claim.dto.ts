import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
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
  @ApiProperty({ example: '11111111-1111-1111-1111-111111111111' })
  @IsUUID()
  deviceId: string;

  @ApiProperty({ example: 'SCREEN_DAMAGE' })
  @IsString()
  @MinLength(2)
  incidentType: string;

  @ApiProperty({ example: 'Dropped phone on concrete stairs and cracked screen' })
  @IsString()
  @MinLength(10)
  description: string;

  @ApiPropertyOptional({ example: 'https://example.com/photo.jpg' })
  @IsOptional()
  @IsUrl()
  photoUrl?: string;

  // Money is always stored as integer minor units (paise).
  @ApiProperty({ example: 1200000, description: 'Claimed amount in paise' })
  @IsInt()
  @Min(1)
  claimedAmountMinor: number;
}
