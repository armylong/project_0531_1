import React, { useEffect, useState } from 'react';
import { Table, Card, Button, Input, Select, Tag, Space, Modal, Form, message, Popconfirm, Progress, Row, Col, Statistic, Descriptions } from 'antd';
import { PlusOutlined, SearchOutlined, EditOutlined, DeleteOutlined, ThunderboltOutlined, CheckCircleOutlined, CloseCircleOutlined, EyeOutlined } from '@ant-design/icons';
import { chargingPileApi } from '../services/api';
import { formatPower, formatCurrency, formatDateTime, formatEnergy, formatDuration } from '../utils/format';

const { Option } = Select;

const typeMap: Record<string, { label: string; color: string }> = {
  AC_SLOW: { label: '交流慢充', color: 'blue' },
  AC_FAST: { label: '交流快充', color: 'cyan' },
  DC_FAST: { label: '直流快充', color: 'orange' },
  SUPER_FAST: { label: '超级快充', color: 'red' },
};

const statusMap: Record<string, { label: string; color: string }> = {
  AVAILABLE: { label: '可用', color: 'success' },
  CHARGING: { label: '充电中', color: 'processing' },
  FAULT: { label: '故障', color: 'error' },
  OFFLINE: { label: '离线', color: 'default' },
  MAINTENANCE: { label: '维护中', color: 'warning' },
};

const ChargingPiles: React.FC = () => {
  const [data, setData] = useState<any[]>([]);
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [filters, setFilters] = useState({ keyword: '', type: undefined, status: undefined });
  const [modalVisible, setModalVisible] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState<any>(null);
  const [form] = Form.useForm();

  const fetchData = async (page = 1, pageSize = 10) => {
    try {
      setLoading(true);
      const [listRes, statsRes] = await Promise.all([
        chargingPileApi.getList({ page, pageSize, ...filters }),
        chargingPileApi.getStats(),
      ]);
      setData(listRes.data.data);
      setStats(statsRes.data);
      setPagination({
        current: listRes.data.page,
        pageSize: listRes.data.pageSize,
        total: listRes.data.total,
      });
    } catch (error) {
      message.error('获取数据失败');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [filters]);

  const handleSearch = () => fetchData(1);
  const handleReset = () => setFilters({ keyword: '', type: undefined, status: undefined });

  const handleAdd = () => {
    setEditingRecord(null);
    form.resetFields();
    setModalVisible(true);
  };

  const handleEdit = (record: any) => {
    setEditingRecord(record);
    form.setFieldsValue(record);
    setModalVisible(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await chargingPileApi.delete(id);
      message.success('删除成功');
      fetchData();
    } catch (error) {
      message.error('删除失败');
    }
  };

  const handleViewDetail = async (id: number) => {
    try {
      const res = await chargingPileApi.getById(id);
      setEditingRecord(res.data);
      setDetailModalVisible(true);
    } catch (error) {
      message.error('获取详情失败');
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editingRecord) {
        await chargingPileApi.update(editingRecord.id, values);
        message.success('更新成功');
      } else {
        await chargingPileApi.create(values);
        message.success('创建成功');
      }
      setModalVisible(false);
      fetchData();
    } catch (error) {
      // 表单验证失败
    }
  };

  const columns = [
    { title: 'ID', dataIndex: 'id', width: 80 },
    { title: '编号', dataIndex: 'code' },
    { title: '名称', dataIndex: 'name' },
    {
      title: '类型',
      dataIndex: 'type',
      render: (type: string) => <Tag color={typeMap[type]?.color}>{typeMap[type]?.label}</Tag>,
    },
    {
      title: '功率',
      dataIndex: 'power',
      render: (v: number) => formatPower(v),
    },
    {
      title: '在线状态',
      dataIndex: 'isOnline',
      render: (v: boolean) => v ?
        <Tag icon={<CheckCircleOutlined />} color="success">在线</Tag> :
        <Tag icon={<CloseCircleOutlined />} color="error">离线</Tag>,
    },
    {
      title: '运行状态',
      dataIndex: 'status',
      render: (status: string) => <Tag color={statusMap[status]?.color}>{statusMap[status]?.label}</Tag>,
    },
    {
      title: '累计充电',
      dataIndex: 'totalEnergy',
      render: (v: number) => `${v?.toFixed(2) || 0} kWh`,
    },
    {
      title: '累计收入',
      dataIndex: 'totalIncome',
      render: (v: number) => formatCurrency(v),
    },
    {
      title: '操作',
      width: 200,
      render: (_: any, record: any) => (
        <Space>
          <Button type="link" icon={<EyeOutlined />} onClick={() => handleViewDetail(record.id)}>详情</Button>
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>编辑</Button>
          <Popconfirm title="确认删除?" onConfirm={() => handleDelete(record.id)}>
            <Button type="link" danger icon={<DeleteOutlined />}>删除</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  return (
    <div>
      <Row gutter={[16, 16]} style={{ marginBottom: 16 }}>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="充电桩总数"
              value={stats?.total || 0}
              prefix={<ThunderboltOutlined />}
            />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="在线率"
              value={stats?.onlineRate || 0}
              suffix="%"
              valueStyle={{ color: '#52c41a' }}
            />
            <Progress percent={stats?.onlineRate || 0} size="small" showInfo={false} />
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
              <div>可用: <Tag color="success">{stats?.byStatus?.available || 0}</Tag></div>
              <div>充电中: <Tag color="processing">{stats?.byStatus?.charging || 0}</Tag></div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 8 }}>
              <div>故障: <Tag color="error">{stats?.byStatus?.fault || 0}</Tag></div>
              <div>维护: <Tag color="warning">{stats?.byStatus?.maintenance || 0}</Tag></div>
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={12} lg={6}>
          <Card>
            <Statistic
              title="离线数量"
              value={stats?.offline || 0}
              valueStyle={{ color: stats?.offline > 0 ? '#cf1322' : '#52c41a' }}
            />
          </Card>
        </Col>
      </Row>

      <Card style={{ marginBottom: 16 }}>
        <Space wrap>
          <Input
            placeholder="搜索编号/名称"
            value={filters.keyword}
            onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
            style={{ width: 250 }}
            prefix={<SearchOutlined />}
            allowClear
          />
          <Select
            placeholder="选择类型"
            value={filters.type}
            onChange={(value) => setFilters({ ...filters, type: value })}
            style={{ width: 150 }}
            allowClear
          >
            {Object.entries(typeMap).map(([key, { label }]) => (
              <Option key={key} value={key}>{label}</Option>
            ))}
          </Select>
          <Select
            placeholder="选择状态"
            value={filters.status}
            onChange={(value) => setFilters({ ...filters, status: value })}
            style={{ width: 150 }}
            allowClear
          >
            {Object.entries(statusMap).map(([key, { label }]) => (
              <Option key={key} value={key}>{label}</Option>
            ))}
          </Select>
          <Button type="primary" onClick={handleSearch}>搜索</Button>
          <Button onClick={handleReset}>重置</Button>
        </Space>
      </Card>

      <Card
        title="充电桩列表"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            新增充电桩
          </Button>
        }
      >
        <Table
          columns={columns}
          dataSource={data}
          rowKey="id"
          loading={loading}
          pagination={{
            ...pagination,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
            onChange: (page, pageSize) => fetchData(page, pageSize),
          }}
        />
      </Card>

      <Modal
        title={editingRecord ? '编辑充电桩' : '新增充电桩'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="code" label="编号" rules={[{ required: true }]}>
            <Input disabled={!!editingRecord} />
          </Form.Item>
          <Form.Item name="name" label="名称" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="type" label="类型" rules={[{ required: true }]}>
            <Select>
              {Object.entries(typeMap).map(([key, { label }]) => (
                <Option key={key} value={key}>{label}</Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="power" label="功率(kW)" rules={[{ required: true }]}>
            <Input type="number" />
          </Form.Item>
          <Form.Item name="voltage" label="电压(V)" rules={[{ required: true }]}>
            <Input type="number" />
          </Form.Item>
          <Form.Item name="current" label="电流(A)" rules={[{ required: true }]}>
            <Input type="number" />
          </Form.Item>
          <Form.Item name="parkingSpaceId" label="车位ID" rules={[{ required: true }]}>
            <Input type="number" />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="充电桩详情"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={null}
        width={800}
      >
        {editingRecord && (
          <Descriptions bordered column={2}>
            <Descriptions.Item label="编号">{editingRecord.code}</Descriptions.Item>
            <Descriptions.Item label="名称">{editingRecord.name}</Descriptions.Item>
            <Descriptions.Item label="类型">
              <Tag color={typeMap[editingRecord.type]?.color}>{typeMap[editingRecord.type]?.label}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="功率">{formatPower(editingRecord.power)}</Descriptions.Item>
            <Descriptions.Item label="电压">{editingRecord.voltage} V</Descriptions.Item>
            <Descriptions.Item label="电流">{editingRecord.current} A</Descriptions.Item>
            <Descriptions.Item label="在线状态">
              {editingRecord.isOnline ?
                <Tag icon={<CheckCircleOutlined />} color="success">在线</Tag> :
                <Tag icon={<CloseCircleOutlined />} color="error">离线</Tag>
              }
            </Descriptions.Item>
            <Descriptions.Item label="运行状态">
              <Tag color={statusMap[editingRecord.status]?.color}>{statusMap[editingRecord.status]?.label}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="车位">{editingRecord.parkingSpace?.code} - {editingRecord.parkingSpace?.location}</Descriptions.Item>
            <Descriptions.Item label="最后在线时间">{editingRecord.lastOnlineAt ? formatDateTime(editingRecord.lastOnlineAt) : '-'}</Descriptions.Item>
            <Descriptions.Item label="累计充电时长">{formatDuration(editingRecord.totalChargingTime)}</Descriptions.Item>
            <Descriptions.Item label="累计充电量">{formatEnergy(editingRecord.totalEnergy)}</Descriptions.Item>
            <Descriptions.Item label="累计收入">{formatCurrency(editingRecord.totalIncome)}</Descriptions.Item>
            <Descriptions.Item label="创建时间">{formatDateTime(editingRecord.createdAt)}</Descriptions.Item>
            <Descriptions.Item label="更新时间">{formatDateTime(editingRecord.updatedAt)}</Descriptions.Item>
          </Descriptions>
        )}
        {editingRecord?.orders && editingRecord.orders.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <h4>最近充电记录</h4>
            <Table
              dataSource={editingRecord.orders}
              rowKey="id"
              size="small"
              pagination={false}
              columns={[
                { title: '订单号', dataIndex: 'orderNo' },
                { title: '状态', dataIndex: 'status', render: (v: string) => <Tag color={v === 'COMPLETED' ? 'success' : 'processing'}>{v === 'COMPLETED' ? '已完成' : '进行中'}</Tag> },
                { title: '金额', dataIndex: 'totalAmount', render: (v: number) => formatCurrency(v) },
                { title: '时间', dataIndex: 'createdAt', render: (v: string) => formatDateTime(v) },
              ]}
            />
          </div>
        )}
        {editingRecord?.faultReports && editingRecord.faultReports.length > 0 && (
          <div style={{ marginTop: 16 }}>
            <h4>最近故障记录</h4>
            <Table
              dataSource={editingRecord.faultReports}
              rowKey="id"
              size="small"
              pagination={false}
              columns={[
                { title: '故障编号', dataIndex: 'reportNo' },
                { title: '故障类型', dataIndex: 'faultType' },
                { title: '状态', dataIndex: 'status', render: (v: string) => <Tag color={v === 'RESOLVED' ? 'success' : 'error'}>{v === 'RESOLVED' ? '已解决' : '待处理'}</Tag> },
                { title: '上报时间', dataIndex: 'reportedAt', render: (v: string) => formatDateTime(v) },
              ]}
            />
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ChargingPiles;
