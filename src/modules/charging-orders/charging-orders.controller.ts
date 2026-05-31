import { Controller, Get, Post, Put, Delete, Body, Param, Query, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ChargingOrdersService } from './charging-orders.service';
import { CreateChargingOrderDto, CompleteOrderDto, PayOrderDto } from './dto/create-charging-order.dto';
import { UpdateChargingOrderDto } from './dto/update-charging-order.dto';
import { QueryChargingOrderDto } from './dto/query-charging-order.dto';

@ApiTags('充电订单')
@Controller('charging-orders')
export class ChargingOrdersController {
  constructor(private readonly chargingOrdersService: ChargingOrdersService) {}

  @Get('stats/revenue')
  @ApiOperation({ summary: '获取收入统计' })
  getRevenueStats(@Query('days') days?: number) {
    return this.chargingOrdersService.getRevenueStats(days || 30);
  }

  @Get()
  @ApiOperation({ summary: '获取订单列表' })
  findAll(@Query() query: QueryChargingOrderDto) {
    return this.chargingOrdersService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取订单详情' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.chargingOrdersService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: '创建充电订单' })
  create(@Body() createChargingOrderDto: CreateChargingOrderDto) {
    return this.chargingOrdersService.create(createChargingOrderDto);
  }

  @Post(':id/complete')
  @ApiOperation({ summary: '完成充电订单' })
  complete(@Param('id', ParseIntPipe) id: number, @Body() completeOrderDto: CompleteOrderDto) {
    return this.chargingOrdersService.complete(id, completeOrderDto);
  }

  @Post(':id/pay')
  @ApiOperation({ summary: '支付订单' })
  pay(@Param('id', ParseIntPipe) id: number, @Body() payOrderDto: PayOrderDto) {
    return this.chargingOrdersService.pay(id, payOrderDto);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新订单' })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateChargingOrderDto: UpdateChargingOrderDto) {
    return this.chargingOrdersService.update(id, updateChargingOrderDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除订单' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.chargingOrdersService.remove(id);
  }
}
