import React, { useEffect, useState } from 'react';
import { Row, Col, Card, Statistic, Table, Tag, Progress } from 'antd';
import {
  ThunderboltOutlined,
  UserOutlined,
  ShoppingOutlined,
  DollarOutlined,
  WarningOutlined,
  ToolOutlined,
} from '@ant-design/icons';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar } from 'recharts';
import { dashboardApi } from '../services/api';
import { formatCurrency, formatDateTime } from '../utils/format';

const Dashboard: React.FC = () => {
  const [overview, setOverview] = useState<any>(null);
  const [revenueTrend, setRevenueTrend] = useState<any[]>([]);
  const [recentOrders, setRecentOrders] = useState<any[]>([]);
  const [recentFaults, setRecentFaults] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [overviewRes, trendRes, ordersRes, faultsRes] = await Promise.all([
        dashboardApi.getOverview(),
        dashboardApi.getRevenueTrend(),
        dashboardApi.getRecentOrders(),
        dashboardApi.getRecentFaults(),
      ]);
      setOverview(overviewRes.data);
      setRevenueTrend(trendRes.data);
      setRecentOrders(ordersRes.data);
      setRecentFaults(faultsRes.data);
    } catch (error) {
      console.error('获取数据失败:', error);
    } finally {
      setLoading(false);
    }
  };

  const orderColumns = [
    { title: '订单号', dataIndex: 'orderNo', key: 'orderNo' },
    { title: '用户', dataIndex: ['user', 'name'], key: 'user' },
    { title: '充电桩', dataIndex: ['pile', 'name'], key: 'pile' },
    { title: '金额', dataIndex: 'totalAmount', key: 'amount', render: (v: number) => formatCurrency(v) },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (v: string) => {
        const colors: Record<string, string> = { PENDING: 'default', CHARGING: 'processing', COMPLETED: 'success', CANCELLED: 'error' };
        const labels: Record<string, string> = { PENDING: '待处理', CHARGING: '充电中', COMPLETED: '已完成', CANCELLED: '已取消' };
        return <Tag color={colors[v]}>{labels[v]}</Tag>;
      },
    },
    { title: '时间', dataIndex: 'createdAt', key: 'time', render: (v: string) => formatDateTime(v) },
  ];

  const faultColumns = [
    { title: '故障编号', dataIndex: 'reportNo', key: 'reportNo' },
    { title: '充电桩', dataIndex: ['pile', 'name'], key: 'pile' },
    { title: '故障类型', dataIndex: 'faultType', key: 'type' },
    {
      title: '优先级',
      dataIndex: 'priority',
      key: 'priority',
      render: (v: string) => {
        const colors: Record<string, string> = { LOW: 'success', MEDIUM: 'warning', HIGH: 'orange', URGENT: 'error' };
        const labels: Record<string, string> = { LOW: '低', MEDIUM: '中', HIGH: '高', URGENT: '紧急' };
        return <Tag color={colors[v]}>{labels[v]}</Tag>;
      },
    },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      render: (v: string) => {
        const colors: Record<string, string> = { PENDING: 'error', ASSIGNED: 'warning', PROCESSING: 'processing', RESOLVED: 'success', CLOSED: 'default' };
        const labels: Record<string, string> = { PENDING: '待处理', ASSIGNED: '已分配', PROCESSING: '处理中', RESOLVED: '已解决', CLOSED: '已关闭' };
        return <Tag color={colors[v]}>{labels[v]}</Tag>;
      },
    },
    { title: '上报时间', dataIndex: 'reportedAt', key: 'time', render: (v: string) => formatDateTime(v) },
  ];

  return (
    <div>
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card loading={loading}>
            <Statistic
              title="充电桩总数"
              value={overview?.piles?.total || 0}
              prefix={<ThunderboltOutlined />}
              suffix={
                <span style={{ fontSize: 14, color: '#52c41a' }}>
                  ({overview?.piles?.onlineRate || 0}% 在线)
                </span>
              }
            />
            <Progress percent={overview?.piles?.onlineRate || 0} size="small" showInfo={false} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card loading={loading}>
            <Statistic
              title="注册用户"
              value={overview?.users?.total || 0}
              prefix={<UserOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card loading={loading}>
            <Statistic
              title="今日订单"
              value={overview?.orders?.today || 0}
              prefix={<ShoppingOutlined />}
              suffix={
                <span style={{ fontSize: 14 }}>
                  / 本月 {overview?.orders?.thisMonth || 0}
                </span>
              }
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card loading={loading}>
            <Statistic
              title="今日收入"
              value={formatCurrency(overview?.revenue?.today || 0)}
              prefix={<DollarOutlined />}
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={12}>
          <Card title="收入趋势（近7天）" loading={loading}>
            <ResponsiveContainer width="100%" height={300}>
              <LineChart data={revenueTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip formatter={(value: number) => formatCurrency(value)} />
                <Line type="monotone" dataKey="revenue" stroke="#1890ff" strokeWidth={2} />
              </LineChart>
            </ResponsiveContainer>
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card title="订单趋势（近7天）" loading={loading}>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={revenueTrend}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="date" />
                <YAxis />
                <Tooltip />
                <Bar dataKey="orders" fill="#52c41a" />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} lg={12}>
          <Card
            title="最近订单"
            loading={loading}
            extra={<Tag color="blue">共 {recentOrders.length} 条</Tag>}
          >
            <Table
              dataSource={recentOrders}
              columns={orderColumns}
              rowKey="id"
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
        <Col xs={24} lg={12}>
          <Card
            title="最近故障"
            loading={loading}
            extra={
              <Tag color="red">
                <WarningOutlined /> 待处理 {overview?.faults?.pending || 0}
              </Tag>
            }
          >
            <Table
              dataSource={recentFaults}
              columns={faultColumns}
              rowKey="id"
              pagination={false}
              size="small"
            />
          </Card>
        </Col>
      </Row>

      <Row gutter={[16, 16]} style={{ marginTop: 16 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card loading={loading}>
            <Statistic
              title="待处理故障"
              value={overview?.faults?.pending || 0}
              valueStyle={{ color: '#cf1322' }}
              prefix={<WarningOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card loading={loading}>
            <Statistic
              title="待处理维修单"
              value={overview?.maintenance?.pending || 0}
              valueStyle={{ color: '#faad14' }}
              prefix={<ToolOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card loading={loading}>
            <Statistic
              title="本月收入"
              value={formatCurrency(overview?.revenue?.thisMonth || 0)}
              prefix={<DollarOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card loading={loading}>
            <Statistic
              title="累计收入"
              value={formatCurrency(overview?.revenue?.total || 0)}
              prefix={<DollarOutlined />}
            />
          </Card>
        </Col>
      </Row>
    </div>
  );
};

export default Dashboard;
