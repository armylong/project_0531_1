# 小区充电桩运营与故障处理系统

一个完整的小区充电桩运营管理平台，包含充电桩管理、车位管理、用户管理、充电订单、故障上报、维修派单、收入统计和设备在线率看板等功能。

## 技术栈

### 后端
- **框架**: NestJS (TypeScript)
- **ORM**: Prisma
- **数据库**: SQLite
- **API文档**: Swagger/OpenAPI

### 前端
- **框架**: React 18 + TypeScript
- **UI组件库**: Ant Design 5
- **图表**: Recharts
- **构建工具**: Vite

## 功能模块

### 1. 数据看板 (Dashboard)
- 运营概览统计（充电桩总数、在线率、用户数、订单数、收入）
- 收入趋势图表（近7天）
- 订单趋势图表
- 最近订单列表
- 最近故障列表
- 设备在线率监控

### 2. 用户管理
- 用户列表（支持分页、筛选、搜索）
- 新增/编辑/删除用户
- 角色管理（管理员、运营人员、维修工程师、普通用户）
- 状态管理（正常、禁用、封禁）

### 3. 车位管理
- 车位列表（支持按楼层、区域筛选）
- 车位状态管理（可用、占用、预留、禁用）
- 关联充电桩查看

### 4. 充电桩管理
- 充电桩列表（支持按类型、状态筛选）
- 充电桩统计看板（总数、在线率、各状态数量）
- 充电桩详情（充电记录、故障记录）
- 充电桩类型：交流慢充(7kW)、交流快充(22kW)、直流快充(60kW)、超级快充(120kW)

### 5. 充电订单
- 订单列表（支持按状态、支付状态筛选）
- 订单详情查看
- 创建充电订单
- 完成充电订单
- 支付订单
- 收入统计

### 6. 故障上报
- 故障列表（支持按类型、状态、优先级筛选）
- 上报故障
- 故障状态流转（待处理→已分配→处理中→已解决）
- 故障解决
- 故障类型：硬件故障、软件故障、网络故障、电源故障、其他

### 7. 维修派单
- 维修单列表（支持按状态、优先级筛选）
- 创建维修单
- 维修状态流转（待处理→已分配→进行中→已完成）
- 开始维修
- 完成维修（记录费用、材料、备注）
- 关联故障单

## 测试账号

| 角色 | 用户名 | 密码 |
|------|--------|------|
| 管理员 | admin | admin123 |
| 运营人员 | operator | operator123 |
| 维修工程师 | maintenance | maint123 |
| 普通用户 | user1-user10 | user123 |

## 快速开始

### 方式一：本地开发环境

#### 1. 克隆项目并安装依赖

```bash
cd charging-station-system

# 安装后端依赖
npm install

# 安装前端依赖
cd frontend
npm install
cd ..
```

#### 2. 初始化数据库

```bash
# 生成 Prisma 客户端
npx prisma generate

# 运行数据库迁移
npx prisma migrate dev --name init

# 填充初始数据
npx prisma db seed
```

#### 3. 启动服务

```bash
# 方式1：分别启动前后端（推荐开发使用）
# 终端1 - 启动后端
npm run start:dev

# 终端2 - 启动前端
cd frontend
npm run dev
```

#### 4. 访问应用

- 前端页面: http://localhost:3000
- 后端 API: http://localhost:3001/api
- API 文档: http://localhost:3001/api/docs

### 方式二：Docker 部署

#### 1. 构建并启动容器

```bash
# 构建镜像并启动
docker-compose up -d --build

# 查看日志
docker-compose logs -f
```

#### 2. 访问应用

- 前端页面: http://localhost:3001
- API 文档: http://localhost:3001/api/docs

#### 3. 停止服务

```bash
docker-compose down

# 删除数据卷（谨慎使用）
docker-compose down -v
```

### 方式三：仅 Docker 运行（不构建前端）

```bash
# 构建 Docker 镜像
docker build -t charging-station-system .

# 运行容器
docker run -d \
  -p 3001:3001 \
  -v $(pwd)/data:/app/data \
  --name charging-station \
  charging-station-system
```

## 项目结构

```
charging-station-system/
├── src/                          # 后端源代码
│   ├── modules/                  # 业务模块
│   │   ├── users/               # 用户管理
│   │   ├── parking-spaces/      # 车位管理
│   │   ├── charging-piles/      # 充电桩管理
│   │   ├── charging-orders/     # 充电订单
│   │   ├── fault-reports/       # 故障上报
│   │   ├── maintenance-orders/  # 维修派单
│   │   └── dashboard/           # 数据看板
│   ├── prisma/                  # Prisma 服务
│   ├── common/                  # 公共模块
│   ├── app.module.ts            # 根模块
│   └── main.ts                  # 入口文件
├── frontend/                     # 前端源代码
│   ├── src/
│   │   ├── components/          # 组件
│   │   ├── pages/               # 页面
│   │   ├── services/            # API 服务
│   │   ├── utils/               # 工具函数
│   │   └── types/               # 类型定义
│   ├── package.json
│   └── vite.config.ts
├── prisma/
│   ├── schema.prisma            # 数据库模型
│   └── seed.ts                  # 初始数据
├── Dockerfile                    # Docker 构建文件
├── docker-compose.yml            # Docker Compose 配置
├── package.json
└── README.md
```

## 核心数据模型

### User (用户)
- id, username, password, name, phone, email
- role: ADMIN | OPERATOR | MAINTENANCE | USER
- status: ACTIVE | INACTIVE | BANNED

### ParkingSpace (车位)
- id, code, location, floor, area
- status: AVAILABLE | OCCUPIED | RESERVED | DISABLED

### ChargingPile (充电桩)
- id, code, name, type, power, voltage, current
- status: AVAILABLE | CHARGING | FAULT | OFFLINE | MAINTENANCE
- isOnline, lastOnlineAt, totalChargingTime, totalEnergy, totalIncome

### ChargingOrder (充电订单)
- id, orderNo, userId, pileId
- startTime, endTime, duration, energyConsumed
- pricePerKwh, totalAmount
- status: PENDING | CHARGING | COMPLETED | CANCELLED
- paymentStatus: UNPAID | PAID | REFUNDED

### FaultReport (故障上报)
- id, reportNo, pileId, reporterId
- faultType: HARDWARE | SOFTWARE | NETWORK | POWER | OTHER
- description, status, priority
- reportedAt, resolvedAt, resolution

### MaintenanceOrder (维修派单)
- id, orderNo, pileId, faultReportId
- assignee, description, status, priority
- scheduledAt, startedAt, completedAt
- cost, materials, notes

## 常用命令

```bash
# 开发命令
npm run start:dev          # 启动开发服务器
npm run build              # 构建生产版本
npm run db:generate        # 生成 Prisma 客户端
npm run db:migrate         # 运行数据库迁移
npm run db:seed            # 填充初始数据
npm run db:reset           # 重置数据库

# 前端命令（在 frontend 目录下）
npm run dev                # 启动开发服务器
npm run build              # 构建生产版本
```

## API 接口

### 用户管理
- GET    /api/users              # 获取用户列表
- GET    /api/users/:id          # 获取用户详情
- POST   /api/users              # 创建用户
- PUT    /api/users/:id          # 更新用户
- DELETE /api/users/:id          # 删除用户

### 车位管理
- GET    /api/parking-spaces     # 获取车位列表
- GET    /api/parking-spaces/:id # 获取车位详情
- POST   /api/parking-spaces     # 创建车位
- PUT    /api/parking-spaces/:id # 更新车位
- DELETE /api/parking-spaces/:id # 删除车位

### 充电桩管理
- GET    /api/charging-piles              # 获取充电桩列表
- GET    /api/charging-piles/:id          # 获取充电桩详情
- POST   /api/charging-piles              # 创建充电桩
- PUT    /api/charging-piles/:id          # 更新充电桩
- DELETE /api/charging-piles/:id          # 删除充电桩
- GET    /api/charging-piles/stats/overview # 获取统计概览

### 充电订单
- GET    /api/charging-orders              # 获取订单列表
- GET    /api/charging-orders/:id          # 获取订单详情
- POST   /api/charging-orders              # 创建订单
- POST   /api/charging-orders/:id/complete # 完成订单
- POST   /api/charging-orders/:id/pay      # 支付订单
- PUT    /api/charging-orders/:id          # 更新订单
- DELETE /api/charging-orders/:id          # 删除订单
- GET    /api/charging-orders/stats/revenue # 收入统计

### 故障上报
- GET    /api/fault-reports         # 获取故障列表
- GET    /api/fault-reports/:id     # 获取故障详情
- POST   /api/fault-reports         # 上报故障
- PUT    /api/fault-reports/:id     # 更新故障
- POST   /api/fault-reports/:id/resolve # 解决故障
- DELETE /api/fault-reports/:id     # 删除故障

### 维修派单
- GET    /api/maintenance-orders         # 获取维修单列表
- GET    /api/maintenance-orders/:id     # 获取维修单详情
- POST   /api/maintenance-orders         # 创建维修单
- PUT    /api/maintenance-orders/:id     # 更新维修单
- POST   /api/maintenance-orders/:id/start    # 开始维修
- POST   /api/maintenance-orders/:id/complete # 完成维修
- DELETE /api/maintenance-orders/:id     # 删除维修单

### 数据看板
- GET /api/dashboard/overview      # 运营概览
- GET /api/dashboard/online-rate   # 设备在线率
- GET /api/dashboard/revenue-trend # 收入趋势
- GET /api/dashboard/recent-orders # 最近订单
- GET /api/dashboard/recent-faults # 最近故障

## 注意事项

1. **数据库**: 项目使用 SQLite，数据文件位于 `./data/dev.db`，请勿删除
2. **前端构建**: 前端构建后会输出到 `public` 目录，由后端静态文件服务提供
3. **Docker**: 容器启动时会自动运行数据库迁移和 seed，无需手动操作
4. **端口**: 后端默认端口 3001，前端开发服务器端口 3000
5. **环境配置**: 项目根目录已创建 `.env` 文件，包含数据库连接配置

## 许可证

MIT
