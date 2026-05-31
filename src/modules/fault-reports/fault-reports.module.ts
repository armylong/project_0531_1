import { Module } from '@nestjs/common';
import { FaultReportsController } from './fault-reports.controller';
import { FaultReportsService } from './fault-reports.service';

@Module({
  controllers: [FaultReportsController],
  providers: [FaultReportsService],
  exports: [FaultReportsService],
})
export class FaultReportsModule {}
