import { IsString, IsOptional, IsNumber, IsInt, IsBoolean } from 'class-validator';

export class CreateChargingPileDto {
  @IsString()
  code: string;

  @IsString()
  name: string;

  @IsString()
  type: string;

  @IsNumber()
  power: number;

  @IsNumber()
  voltage: number;

  @IsNumber()
  current: number;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsBoolean()
  isOnline?: boolean;

  @IsInt()
  parkingSpaceId: number;
}
