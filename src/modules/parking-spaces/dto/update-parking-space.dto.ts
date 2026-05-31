import { IsString, IsOptional } from 'class-validator';

export class UpdateParkingSpaceDto {
  @IsOptional()
  @IsString()
  location?: string;

  @IsOptional()
  @IsString()
  floor?: string;

  @IsOptional()
  @IsString()
  area?: string;

  @IsOptional()
  @IsString()
  status?: string;
}
