import { Controller, Get } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { DashboardService } from './dashboard.service';

@ApiTags('数据看板')
@Controller('dashboard')
export class DashboardController {
  constructor(private readonly dashboardService: DashboardService) {}

  @Get('overview')
  @ApiOperation({ summary: '获取运营概览' })
  getOverview() {
    return this.dashboardService.getOverview();
  }

  @Get('online-rate')
  @ApiOperation({ summary: '获取设备在线率' })
  getOnlineRate() {
    return this.dashboardService.getOnlineRate();
  }

  @Get('revenue-trend')
  @ApiOperation({ summary: '获取收入趋势' })
  getRevenueTrend() {
    return this.dashboardService.getRevenueTrend();
  }

  @Get('recent-orders')
  @ApiOperation({ summary: '获取最近订单' })
  getRecentOrders() {
    return this.dashboardService.getRecentOrders();
  }

  @Get('recent-faults')
  @ApiOperation({ summary: '获取最近故障' })
  getRecentFaults() {
    return this.dashboardService.getRecentFaults();
  }
}
