import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateChargingOrderDto, CompleteOrderDto, PayOrderDto } from './dto/create-charging-order.dto';
import { UpdateChargingOrderDto } from './dto/update-charging-order.dto';
import { QueryChargingOrderDto } from './dto/query-charging-order.dto';

@Injectable()
export class ChargingOrdersService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: QueryChargingOrderDto) {
    const { page = 1, pageSize = 10, keyword, userId, pileId, status, paymentStatus } = query;
    const skip = (page - 1) * pageSize;

    const where: any = {};
    if (keyword) {
      where.orderNo = { contains: keyword };
    }
    if (userId) where.userId = userId;
    if (pileId) where.pileId = pileId;
    if (status) where.status = status;
    if (paymentStatus) where.paymentStatus = paymentStatus;

    const [data, total] = await Promise.all([
      this.prisma.chargingOrder.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              phone: true,
            },
          },
          pile: {
            select: {
              id: true,
              code: true,
              name: true,
            },
          },
        },
      }),
      this.prisma.chargingOrder.count({ where }),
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
    const order = await this.prisma.chargingOrder.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            phone: true,
          },
        },
        pile: {
          select: {
            id: true,
            code: true,
            name: true,
            type: true,
            power: true,
          },
        },
      },
    });

    if (!order) {
      throw new NotFoundException('订单不存在');
    }

    return order;
  }

  async create(createChargingOrderDto: CreateChargingOrderDto) {
    const { userId, pileId, pricePerKwh = 1.2 } = createChargingOrderDto;

    // 检查用户和充电桩
    const [user, pile] = await Promise.all([
      this.prisma.user.findUnique({ where: { id: userId } }),
      this.prisma.chargingPile.findUnique({ where: { id: pileId } }),
    ]);

    if (!user) throw new NotFoundException('用户不存在');
    if (!pile) throw new NotFoundException('充电桩不存在');
    if (pile.status !== 'AVAILABLE') {
      throw new BadRequestException('充电桩当前不可用');
    }

    const now = new Date();
    const orderNo = `ORD${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}${String(now.getTime()).slice(-6)}`;

    const [order] = await this.prisma.$transaction([
      this.prisma.chargingOrder.create({
        data: {
          orderNo,
          userId,
          pileId,
          startTime: now,
          pricePerKwh,
          status: 'CHARGING',
          paymentStatus: 'UNPAID',
          startMeter: pile.totalEnergy,
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              phone: true,
            },
          },
          pile: {
            select: {
              id: true,
              code: true,
              name: true,
            },
          },
        },
      }),
      this.prisma.chargingPile.update({
        where: { id: pileId },
        data: { status: 'CHARGING' },
      }),
    ]);

    return order;
  }

  async complete(id: number, completeOrderDto: CompleteOrderDto) {
    const { energyConsumed, endMeter } = completeOrderDto;
    const order = await this.findOne(id);

    if (order.status !== 'CHARGING') {
      throw new BadRequestException('订单不在充电中状态');
    }

    const now = new Date();
    const duration = Math.floor((now.getTime() - order.startTime.getTime()) / 60000);
    const totalAmount = Math.round(energyConsumed * order.pricePerKwh * 100) / 100;

    const [updatedOrder] = await this.prisma.$transaction([
      this.prisma.chargingOrder.update({
        where: { id },
        data: {
          status: 'COMPLETED',
          endTime: now,
          duration,
          energyConsumed,
          endMeter,
          totalAmount,
        },
        include: {
          user: {
            select: {
              id: true,
              name: true,
              phone: true,
            },
          },
          pile: {
            select: {
              id: true,
              code: true,
              name: true,
            },
          },
        },
      }),
      this.prisma.chargingPile.update({
        where: { id: order.pileId },
        data: {
          status: 'AVAILABLE',
          totalEnergy: { increment: energyConsumed },
          totalIncome: { increment: totalAmount },
          totalChargingTime: { increment: duration },
        },
      }),
    ]);

    return updatedOrder;
  }

  async pay(id: number, payOrderDto: PayOrderDto) {
    const { paymentMethod } = payOrderDto;
    const order = await this.findOne(id);

    if (order.paymentStatus === 'PAID') {
      throw new BadRequestException('订单已支付');
    }

    return this.prisma.chargingOrder.update({
      where: { id },
      data: {
        paymentStatus: 'PAID',
        paymentMethod,
        paidAt: new Date(),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            phone: true,
          },
        },
        pile: {
          select: {
            id: true,
            code: true,
            name: true,
          },
        },
      },
    });
  }

  async update(id: number, updateChargingOrderDto: UpdateChargingOrderDto) {
    await this.findOne(id);

    return this.prisma.chargingOrder.update({
      where: { id },
      data: updateChargingOrderDto,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            phone: true,
          },
        },
        pile: {
          select: {
            id: true,
            code: true,
            name: true,
          },
        },
      },
    });
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.chargingOrder.delete({ where: { id } });
    return { message: '删除成功' };
  }

  async getRevenueStats(days: number) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const orders = await this.prisma.chargingOrder.findMany({
      where: {
        status: 'COMPLETED',
        createdAt: {
          gte: startDate,
        },
      },
      select: {
        totalAmount: true,
        energyConsumed: true,
        createdAt: true,
      },
    });

    const dailyStats = [];
    for (let i = 0; i < days; i++) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];

      const dayOrders = orders.filter(o => o.createdAt.toISOString().startsWith(dateStr));
      const revenue = dayOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
      const energy = dayOrders.reduce((sum, o) => sum + (o.energyConsumed || 0), 0);

      dailyStats.unshift({
        date: dateStr,
        revenue: Math.round(revenue * 100) / 100,
        energy: Math.round(energy * 10) / 10,
        count: dayOrders.length,
      });
    }

    const totalRevenue = orders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const totalEnergy = orders.reduce((sum, o) => sum + (o.energyConsumed || 0), 0);

    return {
      summary: {
        totalRevenue: Math.round(totalRevenue * 100) / 100,
        totalEnergy: Math.round(totalEnergy * 10) / 10,
        totalOrders: orders.length,
        avgOrderValue: orders.length > 0 ? Math.round((totalRevenue / orders.length) * 100) / 100 : 0,
      },
      dailyStats,
    };
  }
}
