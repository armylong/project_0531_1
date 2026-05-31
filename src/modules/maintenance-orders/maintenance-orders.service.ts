import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateMaintenanceOrderDto } from './dto/create-maintenance-order.dto';
import { UpdateMaintenanceOrderDto } from './dto/update-maintenance-order.dto';
import { QueryMaintenanceOrderDto } from './dto/query-maintenance-order.dto';

@Injectable()
export class MaintenanceOrdersService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: QueryMaintenanceOrderDto) {
    const { page = 1, pageSize = 10, keyword, pileId, status, priority, assignee } = query;
    const skip = (page - 1) * pageSize;

    const where: any = {};
    if (keyword) {
      where.OR = [
        { orderNo: { contains: keyword } },
        { description: { contains: keyword } },
      ];
    }
    if (pileId) where.pileId = pileId;
    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (assignee) where.assignee = assignee;

    const [data, total] = await Promise.all([
      this.prisma.maintenanceOrder.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
        include: {
          pile: {
            select: {
              id: true,
              code: true,
              name: true,
            },
          },
          faultReport: {
            select: {
              id: true,
              reportNo: true,
              faultType: true,
              status: true,
            },
          },
        },
      }),
      this.prisma.maintenanceOrder.count({ where }),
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
    const order = await this.prisma.maintenanceOrder.findUnique({
      where: { id },
      include: {
        pile: true,
        faultReport: true,
      },
    });

    if (!order) {
      throw new NotFoundException('维修单不存在');
    }

    return order;
  }

  async create(createMaintenanceOrderDto: CreateMaintenanceOrderDto) {
    const { pileId, faultReportId, assignee, description, priority, scheduledAt } = createMaintenanceOrderDto;

    // 检查充电桩
    const pile = await this.prisma.chargingPile.findUnique({
      where: { id: pileId },
    });

    if (!pile) {
      throw new NotFoundException('充电桩不存在');
    }

    // 检查故障记录
    if (faultReportId) {
      const faultReport = await this.prisma.faultReport.findUnique({
        where: { id: faultReportId },
      });
      if (!faultReport) {
        throw new NotFoundException('故障记录不存在');
      }
    }

    const now = new Date();
    const orderNo = `MNT${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}${String(now.getTime()).slice(-6)}`;

    const [maintenanceOrder] = await this.prisma.$transaction([
      this.prisma.maintenanceOrder.create({
        data: {
          orderNo,
          pileId,
          faultReportId,
          assignee,
          description,
          priority: priority || 'MEDIUM',
          scheduledAt,
          status: 'PENDING',
        },
        include: {
          pile: {
            select: {
              id: true,
              code: true,
              name: true,
            },
          },
          faultReport: {
            select: {
              id: true,
              reportNo: true,
              faultType: true,
            },
          },
        },
      }),
      this.prisma.chargingPile.update({
        where: { id: pileId },
        data: { status: 'MAINTENANCE' },
      }),
    ]);

    // 更新故障记录状态
    if (faultReportId) {
      await this.prisma.faultReport.update({
        where: { id: faultReportId },
        data: { status: 'ASSIGNED' },
      });
    }

    return maintenanceOrder;
  }

  async update(id: number, updateMaintenanceOrderDto: UpdateMaintenanceOrderDto) {
    await this.findOne(id);

    return this.prisma.maintenanceOrder.update({
      where: { id },
      data: updateMaintenanceOrderDto,
      include: {
        pile: {
          select: {
            id: true,
            code: true,
            name: true,
          },
        },
        faultReport: {
          select: {
            id: true,
            reportNo: true,
            faultType: true,
          },
        },
      },
    });
  }

  async start(id: number) {
    const order = await this.findOne(id);

    if (order.status !== 'PENDING' && order.status !== 'ASSIGNED') {
      throw new BadRequestException('维修单状态不允许开始维修');
    }

    return this.prisma.maintenanceOrder.update({
      where: { id },
      data: {
        status: 'IN_PROGRESS',
        startedAt: new Date(),
      },
      include: {
        pile: {
          select: {
            id: true,
            code: true,
            name: true,
          },
        },
        faultReport: {
          select: {
            id: true,
            reportNo: true,
            faultType: true,
          },
        },
      },
    });
  }

  async complete(id: number, data: { cost: number; materials: string; notes: string }) {
    const { cost, materials, notes } = data;
    const order = await this.findOne(id);

    if (order.status !== 'IN_PROGRESS') {
      throw new BadRequestException('维修单不在进行中状态');
    }

    const [updatedOrder] = await this.prisma.$transaction([
      this.prisma.maintenanceOrder.update({
        where: { id },
        data: {
          status: 'COMPLETED',
          completedAt: new Date(),
          cost,
          materials,
          notes,
        },
        include: {
          pile: {
            select: {
              id: true,
              code: true,
              name: true,
            },
          },
          faultReport: {
            select: {
              id: true,
              reportNo: true,
              faultType: true,
            },
          },
        },
      }),
      this.prisma.chargingPile.update({
        where: { id: order.pileId },
        data: { status: 'AVAILABLE' },
      }),
    ]);

    // 更新关联故障记录
    if (order.faultReportId) {
      await this.prisma.faultReport.update({
        where: { id: order.faultReportId },
        data: {
          status: 'RESOLVED',
          resolution: notes,
          resolvedAt: new Date(),
        },
      });
    }

    return updatedOrder;
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.maintenanceOrder.delete({ where: { id } });
    return { message: '删除成功' };
  }
}
