import { IsString, IsOptional, IsNumber } from 'class-validator';

export class UpdateMaintenanceOrderDto {
  @IsOptional()
  @IsString()
  assignee?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  status?: string;

  @IsOptional()
  @IsString()
  priority?: string;

  @IsOptional()
  scheduledAt?: Date;

  @IsOptional()
  @IsNumber()
  cost?: number;

  @IsOptional()
  @IsString()
  materials?: string;

  @IsOptional()
  @IsString()
  notes?: string;
}
