import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateParkingSpaceDto } from './dto/create-parking-space.dto';
import { UpdateParkingSpaceDto } from './dto/update-parking-space.dto';
import { QueryParkingSpaceDto } from './dto/query-parking-space.dto';

@Injectable()
export class ParkingSpacesService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: QueryParkingSpaceDto) {
    const { page = 1, pageSize = 10, keyword, floor, area, status } = query;
    const skip = (page - 1) * pageSize;

    const where: any = {};
    if (keyword) {
      where.OR = [
        { code: { contains: keyword } },
        { location: { contains: keyword } },
      ];
    }
    if (floor) where.floor = floor;
    if (area) where.area = area;
    if (status) where.status = status;

    const [data, total] = await Promise.all([
      this.prisma.parkingSpace.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
        include: {
          chargingPiles: {
            select: {
              id: true,
              code: true,
              name: true,
              status: true,
              isOnline: true,
            },
          },
        },
      }),
      this.prisma.parkingSpace.count({ where }),
    ]);

    return {
      data,
      total,
      page,
      pageSize,
      totalPages: Math.ceil(total / pageSize),
    };
  }

  async findOne(id: number) {
    const parkingSpace = await this.prisma.parkingSpace.findUnique({
      where: { id },
      include: {
        chargingPiles: {
          select: {
            id: true,
            code: true,
            name: true,
            type: true,
            power: true,
            status: true,
            isOnline: true,
          },
        },
      },
    });

    if (!parkingSpace) {
      throw new NotFoundException('车位不存在');
    }

    return parkingSpace;
  }

  async create(createParkingSpaceDto: CreateParkingSpaceDto) {
    return this.prisma.parkingSpace.create({
      data: createParkingSpaceDto,
    });
  }

  async update(id: number, updateParkingSpaceDto: UpdateParkingSpaceDto) {
    await this.findOne(id);

    return this.prisma.parkingSpace.update({
      where: { id },
      data: updateParkingSpaceDto,
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.parkingSpace.delete({ where: { id } });
    return { message: '删除成功' };
  }
}
