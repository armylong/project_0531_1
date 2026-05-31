import { Injectable } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';

@Injectable()
export class DashboardService {
  constructor(private prisma: PrismaService) {}

  async getOverview() {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const thisMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [
      totalPiles,
      onlinePiles,
      totalUsers,
      totalOrders,
      todayOrders,
      monthOrders,
      totalRevenue,
      todayRevenue,
      monthRevenue,
      pendingFaults,
      pendingMaintenance,
    ] = await Promise.all([
      this.prisma.chargingPile.count(),
      this.prisma.chargingPile.count({ where: { isOnline: true } }),
      this.prisma.user.count(),
      this.prisma.chargingOrder.count(),
      this.prisma.chargingOrder.count({ where: { createdAt: { gte: today } } }),
      this.prisma.chargingOrder.count({ where: { createdAt: { gte: thisMonth } } }),
      this.prisma.chargingOrder.aggregate({
        where: { paymentStatus: 'PAID' },
        _sum: { totalAmount: true },
      }),
      this.prisma.chargingOrder.aggregate({
        where: { createdAt: { gte: today }, paymentStatus: 'PAID' },
        _sum: { totalAmount: true },
      }),
      this.prisma.chargingOrder.aggregate({
        where: { createdAt: { gte: thisMonth }, paymentStatus: 'PAID' },
        _sum: { totalAmount: true },
      }),
      this.prisma.faultReport.count({ where: { status: { in: ['PENDING', 'ASSIGNED', 'PROCESSING'] } } }),
      this.prisma.maintenanceOrder.count({ where: { status: { in: ['PENDING', 'ASSIGNED', 'IN_PROGRESS'] } } }),
    ]);

    return {
      piles: {
        total: totalPiles,
        online: onlinePiles,
        offline: totalPiles - onlinePiles,
        onlineRate: totalPiles > 0 ? Math.round((onlinePiles / totalPiles) * 100) : 0,
      },
      users: {
        total: totalUsers,
      },
      orders: {
        total: totalOrders,
        today: todayOrders,
        thisMonth: monthOrders,
      },
      revenue: {
        total: totalRevenue._sum.totalAmount || 0,
        today: todayRevenue._sum.totalAmount || 0,
        thisMonth: monthRevenue._sum.totalAmount || 0,
      },
      faults: {
        pending: pendingFaults,
      },
      maintenance: {
        pending: pendingMaintenance,
      },
    };
  }

  async getOnlineRate() {
    const piles = await this.prisma.chargingPile.findMany({
      select: {
        id: true,
        code: true,
        name: true,
        isOnline: true,
        status: true,
        lastOnlineAt: true,
      },
    });

    const total = piles.length;
    const online = piles.filter(p => p.isOnline).length;
    const offline = total - online;

    const byType = await this.prisma.chargingPile.groupBy({
      by: ['type'],
      _count: { id: true },
      where: { isOnline: true },
    });

    return {
      total,
      online,
      offline,
      onlineRate: total > 0 ? Math.round((online / total) * 100) : 0,
      piles: piles.map(p => ({
        id: p.id,
        code: p.code,
        name: p.name,
        isOnline: p.isOnline,
        status: p.status,
        lastOnlineAt: p.lastOnlineAt,
      })),
      byType: byType.map(t => ({
        type: t.type,
        count: t._count.id,
      })),
    };
  }

  async getRevenueTrend() {
    const days = 7;
    const data = [];

    for (let i = days - 1; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateStr = date.toISOString().split('T')[0];
      const startOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate());
      const endOfDay = new Date(date.getFullYear(), date.getMonth(), date.getDate() + 1);

      const [orders, revenue] = await Promise.all([
        this.prisma.chargingOrder.count({
          where: {
            createdAt: {
              gte: startOfDay,
              lt: endOfDay,
            },
            status: 'COMPLETED',
          },
        }),
        this.prisma.chargingOrder.aggregate({
          where: {
            createdAt: {
              gte: startOfDay,
              lt: endOfDay,
            },
            paymentStatus: 'PAID',
          },
          _sum: { totalAmount: true },
        }),
      ]);

      data.push({
        date: dateStr,
        orders,
        revenue: revenue._sum.totalAmount || 0,
      });
    }

    return data;
  }

  async getRecentOrders() {
    return this.prisma.chargingOrder.findMany({
      take: 10,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: {
            id: true,
            name: true,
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

  async getRecentFaults() {
    return this.prisma.faultReport.findMany({
      take: 10,
      orderBy: { reportedAt: 'desc' },
      include: {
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
}
