import { IsString, IsOptional } from 'class-validator';

export class CreateParkingSpaceDto {
  @IsString()
  code: string;

  @IsString()
  location: string;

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
