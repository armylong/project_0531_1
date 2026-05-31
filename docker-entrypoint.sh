#!/bin/sh
set -e

# 等待数据库准备就绪
echo "正在初始化数据库..."

# 运行数据库迁移
npx prisma migrate deploy || true

# 如果数据库为空，运行 seed
if [ ! -f /app/data/dev.db ]; then
    echo "数据库不存在，创建数据库..."
    npx prisma migrate dev --name init --skip-generate || true
    echo "正在填充初始数据..."
    npx prisma db seed || true
else
    echo "数据库已存在，跳过初始化"
fi

echo "数据库初始化完成"

# 执行传入的命令
exec "$@"
