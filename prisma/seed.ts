import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  console.log('开始初始化数据...');

  // 清理现有数据
  await prisma.maintenanceOrder.deleteMany();
  await prisma.faultReport.deleteMany();
  await prisma.chargingOrder.deleteMany();
  await prisma.chargingPile.deleteMany();
  await prisma.parkingSpace.deleteMany();
  await prisma.user.deleteMany();

  console.log('已清理现有数据');

  // 创建用户
  const admin = await prisma.user.create({
    data: {
      username: 'admin',
      password: 'admin123',
      name: '系统管理员',
      phone: '13800000001',
      email: 'admin@charging.com',
      role: 'ADMIN',
      status: 'ACTIVE',
    },
  });

  const operator = await prisma.user.create({
    data: {
      username: 'operator',
      password: 'operator123',
      name: '运营人员',
      phone: '13800000002',
      email: 'operator@charging.com',
      role: 'OPERATOR',
      status: 'ACTIVE',
    },
  });

  const maintenance = await prisma.user.create({
    data: {
      username: 'maintenance',
      password: 'maint123',
      name: '维修工程师',
      phone: '13800000003',
      email: 'maintenance@charging.com',
      role: 'MAINTENANCE',
      status: 'ACTIVE',
    },
  });

  const users = [];
  for (let i = 1; i <= 10; i++) {
    const user = await prisma.user.create({
      data: {
        username: `user${i}`,
        password: 'user123',
        name: `用户${i}`,
        phone: `138000000${i + 10}`,
        email: `user${i}@example.com`,
        role: 'USER',
        status: 'ACTIVE',
      },
    });
    users.push(user);
  }

  console.log(`已创建 ${users.length + 3} 个用户`);

  // 创建车位
  const parkingSpaces = [];
  const floors = ['B1', 'B2', 'B3'];
  const areas = ['A区', 'B区', 'C区'];

  for (let i = 1; i <= 30; i++) {
    const floor = floors[Math.floor((i - 1) / 10)];
    const area = areas[Math.floor((i - 1) % 3)];
    const space = await prisma.parkingSpace.create({
      data: {
        code: `PS${String(i).padStart(3, '0')}`,
        location: `${floor}${area}`,
        floor,
        area,
        status: 'AVAILABLE',
      },
    });
    parkingSpaces.push(space);
  }

  console.log(`已创建 ${parkingSpaces.length} 个车位`);

  // 创建充电桩
  const chargingPiles = [];
  const pileTypes = ['AC_SLOW', 'AC_FAST', 'DC_FAST', 'SUPER_FAST'];
  const pilePowers = [7, 22, 60, 120];

  for (let i = 1; i <= 20; i++) {
    const typeIndex = (i - 1) % 4;
    const type = pileTypes[typeIndex];
    const power = pilePowers[typeIndex];
    const voltage = type === 'AC_SLOW' ? 220 : 380;
    const current = Math.round((power * 1000 / voltage) * 10) / 10;

    const isOnline = Math.random() > 0.1;
    const status = isOnline
      ? (Math.random() > 0.7 ? 'CHARGING' : 'AVAILABLE')
      : (Math.random() > 0.5 ? 'OFFLINE' : 'FAULT');

    const pile = await prisma.chargingPile.create({
      data: {
        code: `CP${String(i).padStart(3, '0')}`,
        name: `充电桩${i}号`,
        type,
        power,
        voltage,
        current,
        status,
        isOnline,
        lastOnlineAt: isOnline ? new Date() : new Date(Date.now() - Math.random() * 86400000 * 7),
        totalChargingTime: Math.floor(Math.random() * 10000),
        totalEnergy: Math.round(Math.random() * 5000 * 10) / 10,
        totalIncome: Math.round(Math.random() * 10000 * 100) / 100,
        parkingSpaceId: parkingSpaces[i - 1].id,
      },
    });
    chargingPiles.push(pile);
  }

  console.log(`已创建 ${chargingPiles.length} 个充电桩`);

  // 创建充电订单
  const orders = [];
  const now = new Date();

  for (let i = 1; i <= 100; i++) {
    const user = users[Math.floor(Math.random() * users.length)];
    const pile = chargingPiles[Math.floor(Math.random() * chargingPiles.length)];
    const startTime = new Date(now.getTime() - Math.random() * 30 * 24 * 60 * 60 * 1000);
    const isCompleted = Math.random() > 0.3;
    const duration = isCompleted ? Math.floor(Math.random() * 180) + 30 : null;
    const endTime = isCompleted ? new Date(startTime.getTime() + duration * 60 * 1000) : null;
    const energyConsumed = isCompleted ? Math.round(Math.random() * 80 * 10) / 10 : null;
    const totalAmount = energyConsumed ? Math.round(energyConsumed * 1.2 * 100) / 100 : null;

    const order = await prisma.chargingOrder.create({
      data: {
        orderNo: `ORD${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(i).padStart(5, '0')}`,
        userId: user.id,
        pileId: pile.id,
        startTime,
        endTime,
        duration,
        energyConsumed,
        startMeter: Math.round(Math.random() * 10000 * 10) / 10,
        endMeter: energyConsumed ? Math.round((Math.random() * 10000 + energyConsumed) * 10) / 10 : null,
        pricePerKwh: 1.2,
        totalAmount,
        status: isCompleted ? 'COMPLETED' : (Math.random() > 0.5 ? 'CHARGING' : 'PENDING'),
        paymentStatus: isCompleted ? (Math.random() > 0.1 ? 'PAID' : 'UNPAID') : 'UNPAID',
        paymentMethod: isCompleted && Math.random() > 0.1 ? ['微信支付', '支付宝', '银行卡'][Math.floor(Math.random() * 3)] : null,
        paidAt: isCompleted && Math.random() > 0.1 ? endTime : null,
      },
    });
    orders.push(order);
  }

  console.log(`已创建 ${orders.length} 个充电订单`);

  // 创建故障上报
  const faultReports = [];
  const faultTypes = ['HARDWARE', 'SOFTWARE', 'NETWORK', 'POWER', 'OTHER'];

  for (let i = 1; i <= 20; i++) {
    const pile = chargingPiles[Math.floor(Math.random() * chargingPiles.length)];
    const reporter = Math.random() > 0.3 ? users[Math.floor(Math.random() * users.length)] : null;
    const isResolved = Math.random() > 0.4;
    const reportedAt = new Date(now.getTime() - Math.random() * 30 * 24 * 60 * 60 * 1000);

    const faultReport = await prisma.faultReport.create({
      data: {
        reportNo: `FLT${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(i).padStart(4, '0')}`,
        pileId: pile.id,
        reporterId: reporter?.id,
        faultType: faultTypes[Math.floor(Math.random() * faultTypes.length)],
        description: [
          '充电桩屏幕无法显示',
          '充电枪无法拔出',
          '网络连接失败',
          '充电功率异常',
          '设备发出异常声音',
          '支付功能无法使用',
          '充电桩指示灯不亮',
          '充电过程中断',
        ][Math.floor(Math.random() * 8)],
        status: isResolved ? 'RESOLVED' : ['PENDING', 'ASSIGNED', 'PROCESSING'][Math.floor(Math.random() * 3)],
        priority: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'][Math.floor(Math.random() * 4)],
        reportedAt,
        resolvedAt: isResolved ? new Date(reportedAt.getTime() + Math.random() * 7 * 24 * 60 * 60 * 1000) : null,
        resolution: isResolved ? '已修复，设备恢复正常运行' : null,
      },
    });
    faultReports.push(faultReport);
  }

  console.log(`已创建 ${faultReports.length} 个故障上报`);

  // 创建维修派单
  const maintenanceOrders = [];

  for (let i = 1; i <= 15; i++) {
    const pile = chargingPiles[Math.floor(Math.random() * chargingPiles.length)];
    const faultReport = i <= faultReports.length ? faultReports[i - 1] : null;
    const isCompleted = Math.random() > 0.5;
    const createdAt = new Date(now.getTime() - Math.random() * 30 * 24 * 60 * 60 * 1000);

    const maintenanceOrder = await prisma.maintenanceOrder.create({
      data: {
        orderNo: `MNT${now.getFullYear()}${String(now.getMonth() + 1).padStart(2, '0')}${String(i).padStart(4, '0')}`,
        pileId: pile.id,
        faultReportId: faultReport?.id,
        assignee: ['张师傅', '李师傅', '王师傅', '刘师傅'][Math.floor(Math.random() * 4)],
        description: faultReport?.description || '定期巡检维护',
        status: isCompleted ? 'COMPLETED' : ['PENDING', 'ASSIGNED', 'IN_PROGRESS'][Math.floor(Math.random() * 3)],
        priority: ['LOW', 'MEDIUM', 'HIGH', 'URGENT'][Math.floor(Math.random() * 4)],
        scheduledAt: new Date(createdAt.getTime() + 24 * 60 * 60 * 1000),
        startedAt: isCompleted ? new Date(createdAt.getTime() + 2 * 24 * 60 * 60 * 1000) : null,
        completedAt: isCompleted ? new Date(createdAt.getTime() + 3 * 24 * 60 * 60 * 1000) : null,
        cost: isCompleted ? Math.round(Math.random() * 500 * 100) / 100 : null,
        materials: isCompleted ? '更换主板、充电枪线缆' : null,
        notes: isCompleted ? '维修完成，设备已恢复正常' : null,
        createdAt,
      },
    });
    maintenanceOrders.push(maintenanceOrder);
  }

  console.log(`已创建 ${maintenanceOrders.length} 个维修派单`);

  console.log('数据初始化完成！');
  console.log('\n测试账号:');
  console.log('管理员: admin / admin123');
  console.log('运营人员: operator / operator123');
  console.log('维修工程师: maintenance / maint123');
  console.log('普通用户: user1-user10 / user123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
