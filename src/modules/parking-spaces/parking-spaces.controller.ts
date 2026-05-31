import { Controller, Get, Post, Put, Delete, Body, Param, Query, ParseIntPipe } from '@nestjs/common';
import { ApiTags, ApiOperation } from '@nestjs/swagger';
import { ParkingSpacesService } from './parking-spaces.service';
import { CreateParkingSpaceDto } from './dto/create-parking-space.dto';
import { UpdateParkingSpaceDto } from './dto/update-parking-space.dto';
import { QueryParkingSpaceDto } from './dto/query-parking-space.dto';

@ApiTags('车位管理')
@Controller('parking-spaces')
export class ParkingSpacesController {
  constructor(private readonly parkingSpacesService: ParkingSpacesService) {}

  @Get()
  @ApiOperation({ summary: '获取车位列表' })
  findAll(@Query() query: QueryParkingSpaceDto) {
    return this.parkingSpacesService.findAll(query);
  }

  @Get(':id')
  @ApiOperation({ summary: '获取车位详情' })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.parkingSpacesService.findOne(id);
  }

  @Post()
  @ApiOperation({ summary: '创建车位' })
  create(@Body() createParkingSpaceDto: CreateParkingSpaceDto) {
    return this.parkingSpacesService.create(createParkingSpaceDto);
  }

  @Put(':id')
  @ApiOperation({ summary: '更新车位' })
  update(@Param('id', ParseIntPipe) id: number, @Body() updateParkingSpaceDto: UpdateParkingSpaceDto) {
    return this.parkingSpacesService.update(id, updateParkingSpaceDto);
  }

  @Delete(':id')
  @ApiOperation({ summary: '删除车位' })
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.parkingSpacesService.remove(id);
  }
}
