import { Module } from '@nestjs/common';
import { ChargingOrdersController } from './charging-orders.controller';
import { ChargingOrdersService } from './charging-orders.service';

@Module({
  controllers: [ChargingOrdersController],
  providers: [ChargingOrdersService],
  exports: [ChargingOrdersService],
})
export class ChargingOrdersModule {}
