import { Module } from '@nestjs/common';
import { ChargingPilesController } from './charging-piles.controller';
import { ChargingPilesService } from './charging-piles.service';

@Module({
  controllers: [ChargingPilesController],
  providers: [ChargingPilesService],
  exports: [ChargingPilesService],
})
export class ChargingPilesModule {}
