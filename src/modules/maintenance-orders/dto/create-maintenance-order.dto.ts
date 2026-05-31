import { IsInt, IsString, IsOptional } from 'class-validator';

export class CreateMaintenanceOrderDto {
  @IsInt()
  pileId: number;

  @IsOptional()
  @IsInt()
  faultReportId?: number;

  @IsOptional()
  @IsString()
  assignee?: string;

  @IsString()
  description: string;

  @IsOptional()
  @IsString()
  priority?: string;

  @IsOptional()
  scheduledAt?: Date;
}
