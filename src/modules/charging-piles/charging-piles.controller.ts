import { Controller, Get, Post, Put, Delete, Body, Param, Query, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ChargingPilesService } from './charging-piles.service';
import { CreateChargingPileDto } from './dto/create-charging-pile.dto';
import { UpdateChargingPileDto } from './dto/update-charging-pile.dto';
import { QueryChargingPileDto } from './dto/query-charging-pile.dto';

@ApiTags('充电桩管理')
@Controller('charging-piles')
export class ChargingPilesController {
  constructor(private readonly chargingPilesService: ChargingPilesService) {}

  @Get('stats/overview')
  @ApiOperation({ summary: '获取充电桩统计概览' })
  getStats() {
    return this.chargingPilesService.getStats();
  }

  @Get()
  @ApiOperation({ summary: '获取充电桩列表' })
  findAll(@Query() query: QueryChargingPileDto) {
    return this.chargingPilesService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取充电桩详情' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.chargingPilesService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: '创建充电桩' })
  create(@Body() createChargingPileDto: CreateChargingPileDto) {
    return this.chargingPilesService.create(createChargingPileDto);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新充电桩' })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateChargingPileDto: UpdateChargingPileDto) {
    return this.chargingPilesService.update(id, updateChargingPileDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除充电桩' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.chargingPilesService.remove(id);
  }
}
