import { IsString, IsOptional } from 'class-validator';

export class UpdateFaultReportDto {
  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsString()
  priority?: string;

  @IsOptional()
  @IsString()
  resolution?: string;
}
