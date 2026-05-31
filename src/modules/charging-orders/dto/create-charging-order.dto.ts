import { IsInt, IsNumber, IsOptional, IsString } from 'class-validator';

export class CreateChargingOrderDto {
  @IsInt()
  userId: number;

  @IsInt()
  pileId: number;

  @IsOptional()
  @IsNumber()
  pricePerKwh?: number;
}

export class CompleteOrderDto {
  @IsNumber()
  energyConsumed: number;

  @IsNumber()
  endMeter: number;
}

export class PayOrderDto {
  @IsString()
  paymentMethod: string;
}
