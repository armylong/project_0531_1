import { Controller, Get, Post, Put, Delete, Body, Param, Query, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { FaultReportsService } from './fault-reports.service';
import { CreateFaultReportDto } from './dto/create-fault-report.dto';
import { UpdateFaultReportDto } from './dto/update-fault-report.dto';
import { QueryFaultReportDto } from './dto/query-fault-report.dto';

@ApiTags('故障上报')
@Controller('fault-reports')
export class FaultReportsController {
  constructor(private readonly faultReportsService: FaultReportsService) {}

  @Get()
  @ApiOperation({ summary: '获取故障列表' })
  findAll(@Query() query: QueryFaultReportDto) {
    return this.faultReportsService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取故障详情' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.faultReportsService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: '上报故障' })
  create(@Body() createFaultReportDto: CreateFaultReportDto) {
    return this.faultReportsService.create(createFaultReportDto);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新故障' })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateFaultReportDto: UpdateFaultReportDto) {
    return this.faultReportsService.update(id, updateFaultReportDto);
  }

  @Post(':id/resolve')
  @ApiOperation({ summary: '解决故障' })
  resolve(@Param('id', ParseIntPipe) id: number, @Body('resolution') resolution: string) {
    return this.faultReportsService.resolve(id, resolution);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除故障记录' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.faultReportsService.remove(id);
  }
}
