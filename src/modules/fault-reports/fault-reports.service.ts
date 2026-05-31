import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateFaultReportDto } from './dto/create-fault-report.dto';
import { UpdateFaultReportDto } from './dto/update-fault-report.dto';
import { QueryFaultReportDto } from './dto/query-fault-report.dto';

@Injectable()
export class FaultReportsService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: QueryFaultReportDto) {
    const { page = 1, pageSize = 10, keyword, pileId, faultType, status, priority } = query;
    const skip = (page - 1) * pageSize;

    const where: any = {};
    if (keyword) {
      where.OR = [
        { reportNo: { contains: keyword } },
        { description: { contains: keyword } },
      ];
    }
    if (pileId) where.pileId = pileId;
    if (faultType) where.faultType = faultType;
    if (status) where.status = status;
    if (priority) where.priority = priority;

    const [data, total] = await Promise.all([
      this.prisma.faultReport.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { reportedAt: 'desc' },
        include: {
          pile: {
            select: {
              id: true,
              code: true,
              name: true,
            },
          },
          reporter: {
            select: {
              id: true,
              name: true,
              phone: true,
            },
          },
          maintenanceOrder: {
            select: {
              id: true,
              orderNo: true,
              status: true,
              assignee: true,
            },
          },
        },
      }),
      this.prisma.faultReport.count({ where }),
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
    const faultReport = await this.prisma.faultReport.findUnique({
      where: { id },
      include: {
        pile: true,
        reporter: {
          select: {
            id: true,
            name: true,
            phone: true,
          },
        },
        maintenanceOrder: true,
      },
    });

    if (!faultReport) {
      throw new NotFoundException('故障记录不存在');
    }

    return faultReport;
  }

  async create(createFaultReportDto: CreateFaultReportDto) {
    const { pileId, reporterId, faultType, description, images, priority } = createFaultReportDto;

    // 检查充电桩
    const pile = await this.prisma.chargingPile.findUnique({
      where: { id: pileId },
    });

    if (!pile) {
      throw new NotFoundException('充电桩不存在');
    }

    const now = new Date();
    const reportNo = `FLT${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(now.getDate()).padStart(2, '0')}${String(now.getTime()).slice(-6)}`;

    const [faultReport] = await this.prisma.$transaction([
      this.prisma.faultReport.create({
        data: {
          reportNo,
          pileId,
          reporterId,
          faultType,
          description,
          images,
          priority: priority || 'MEDIUM',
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
          reporter: {
            select: {
              id: true,
              name: true,
              phone: true,
            },
          },
        },
      }),
      this.prisma.chargingPile.update({
        where: { id: pileId },
        data: { status: 'FAULT' },
      }),
    ]);

    return faultReport;
  }

  async update(id: number, updateFaultReportDto: UpdateFaultReportDto) {
    await this.findOne(id);

    return this.prisma.faultReport.update({
      where: { id },
      data: updateFaultReportDto,
      include: {
        pile: {
          select: {
            id: true,
            code: true,
            name: true,
          },
        },
        reporter: {
          select: {
            id: true,
            name: true,
            phone: true,
          },
        },
      },
    });
  }

  async resolve(id: number, resolution: string) {
    const faultReport = await this.findOne(id);

    if (faultReport.status === 'RESOLVED' || faultReport.status === 'CLOSED') {
      throw new BadRequestException('故障已解决或已关闭');
    }

    const [updatedFault] = await this.prisma.$transaction([
      this.prisma.faultReport.update({
        where: { id },
        data: {
          status: 'RESOLVED',
          resolution,
          resolvedAt: new Date(),
        },
        include: {
          pile: {
            select: {
              id: true,
              code: true,
              name: true,
            },
          },
          reporter: {
            select: {
              id: true,
              name: true,
              phone: true,
            },
          },
        },
      }),
      this.prisma.chargingPile.update({
        where: { id: faultReport.pileId },
        data: { status: 'AVAILABLE' },
      }),
    ]);

    return updatedFault;
  }

  async remove(id: number) {
    await this.findOne(id);
    await this.prisma.faultReport.delete({ where: { id } });
    return { message: '删除成功' };
  }
}
