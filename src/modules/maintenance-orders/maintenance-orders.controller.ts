import { Controller, Get, Post, Put, Delete, Body, Param, Query, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { MaintenanceOrdersService } from './maintenance-orders.service';
import { CreateMaintenanceOrderDto } from './dto/create-maintenance-order.dto';
import { UpdateMaintenanceOrderDto } from './dto/update-maintenance-order.dto';
import { QueryMaintenanceOrderDto } from './dto/query-maintenance-order.dto';

@ApiTags('维修派单')
@Controller('maintenance-orders')
export class MaintenanceOrdersController {
  constructor(private readonly maintenanceOrdersService: MaintenanceOrdersService) {}

  @Get()
  @ApiOperation({ summary: '获取维修单列表' })
  findAll(@Query() query: QueryMaintenanceOrderDto) {
    return this.maintenanceOrdersService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取维修单详情' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.maintenanceOrdersService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: '创建维修单' })
  create(@Body() createMaintenanceOrderDto: CreateMaintenanceOrderDto) {
    return this.maintenanceOrdersService.create(createMaintenanceOrderDto);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新维修单' })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateMaintenanceOrderDto: UpdateMaintenanceOrderDto) {
    return this.maintenanceOrdersService.update(id, updateMaintenanceOrderDto);
  }

  @Post(':id/start')
  @ApiOperation({ summary: '开始维修' })
  start(@Param('id', ParseIntPipe) id: number) {
    return this.maintenanceOrdersService.start(id);
  }

  @Post(':id/complete')
  @ApiOperation({ summary: '完成维修' })
  complete(@Param('id', ParseIntPipe) id: number, @Body() data: { cost: number; materials: string; notes: string }) {
    return this.maintenanceOrdersService.complete(id, data);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除维修单' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.maintenanceOrdersService.remove(id);
  }
}
