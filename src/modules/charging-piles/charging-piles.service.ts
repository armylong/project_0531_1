import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateChargingPileDto } from './dto/create-charging-pile.dto';
import { UpdateChargingPileDto } from './dto/update-charging-pile.dto';
import { QueryChargingPileDto } from './dto/query-charging-pile.dto';

@Injectable()
export class ChargingPilesService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: QueryChargingPileDto) {
    const { page = 1, pageSize = 10, keyword, type, status, isOnline, parkingSpaceId } = query;
    const skip = (page - 1) * pageSize;

    const where: any = {};
    if (keyword) {
      where.OR = [
        { code: { contains: keyword } },
        { name: { contains: keyword } },
      ];
    }
    if (type) where.type = type;
    if (status) where.status = status;
    if (isOnline !== undefined) where.isOnline = isOnline;
    if (parkingSpaceId) where.parkingSpaceId = parkingSpaceId;

    const [data, total] = await Promise.all([
      this.prisma.chargingPile.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
        include: {
          parkingSpace: {
            select: {
              id: true,
              code: true,
              location: true,
            },
          },
        },
      }),
      this.prisma.chargingPile.count({ where }),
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
    const pile = await this.prisma.chargingPile.findUnique({
      where: { id },
      include: {
        parkingSpace: true,
        orders: {
          take: 10,
          orderBy: { createdAt: 'desc' },
          select: {
            id: true,
            orderNo: true,
            status: true,
            totalAmount: true,
            createdAt: true,
          },
        },
        faultReports: {
          take: 5,
          orderBy: { reportedAt: 'desc' },
          select: {
            id: true,
            reportNo: true,
            faultType: true,
            status: true,
            reportedAt: true,
          },
        },
      },
    });

    if (!pile) {
      throw new NotFoundException('充电桩不存在');
    }

    return pile;
  }

  async create(createChargingPileDto: CreateChargingPileDto) {
    return this.prisma.chargingPile.create({
      data: createChargingPileDto,
      include: {
        parkingSpace: {
          select: {
            id: true,
            code: true,
            location: true,
          },
        },
      },
    });
  }

  async update(id: number, updateChargingPileDto: UpdateChargingPileDto) {
    await this.findOne(id);

    return this.prisma.chargingPile.update({
      where: { id },
      data: updateChargingPileDto,
      include: {
        parkingSpace: {
          select: {
            id: true,
            code: true,
            location: true,
          },
        },
      },
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.chargingPile.delete({ where: { id } });
    return { message: '删除成功' };
  }

  async getStats() {
    const [
      total,
      online,
      offline,
      available,
      charging,
      fault,
      maintenance,
    ] = await Promise.all([
      this.prisma.chargingPile.count(),
      this.prisma.chargingPile.count({ where: { isOnline: true } }),
      this.prisma.chargingPile.count({ where: { isOnline: false } }),
      this.prisma.chargingPile.count({ where: { status: 'AVAILABLE' } }),
      this.prisma.chargingPile.count({ where: { status: 'CHARGING' } }),
      this.prisma.chargingPile.count({ where: { status: 'FAULT' } }),
      this.prisma.chargingPile.count({ where: { status: 'MAINTENANCE' } }),
    ]);

    return {
      total,
      online,
      offline,
      onlineRate: total > 0 ? Math.round((online / total) * 100) : 0,
      byStatus: {
        available,
        charging,
        fault,
        maintenance,
        offline,
      },
    };
  }
}
