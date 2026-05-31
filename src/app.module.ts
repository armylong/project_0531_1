import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';

import { PrismaModule } from './prisma/prisma.module';
import { UsersModule } from './modules/users/users.module';
import { ParkingSpacesModule } from './modules/parking-spaces/parking-spaces.module';
import { ChargingPilesModule } from './modules/charging-piles/charging-piles.module';
import { ChargingOrdersModule } from './modules/charging-orders/charging-orders.module';
import { FaultReportsModule } from './modules/fault-reports/fault-reports.module';
import { MaintenanceOrdersModule } from './modules/maintenance-orders/maintenance-orders.module';
import { DashboardModule } from './modules/dashboard/dashboard.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
    }),
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, '..', 'public'),
      serveRoot: '/',
    }),
    PrismaModule,
    UsersModule,
    ParkingSpacesModule,
    ChargingPilesModule,
    ChargingOrdersModule,
    FaultReportsModule,
    MaintenanceOrdersModule,
    DashboardModule,
  ],
})
export class AppModule {}
