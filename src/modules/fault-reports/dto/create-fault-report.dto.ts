import { IsInt, IsString, IsOptional } from 'class-validator';

export class CreateFaultReportDto {
  @IsInt()
  pileId: number;

  @IsOptional()
  @IsInt()
  reporterId?: number;

  @IsString()
  faultType: string;

  @IsString()
  description: string;

  @IsOptional()
  @IsString()
  images?: string;

  @IsOptional()
  @IsString()
  priority?: string;
}
