import React, { useEffect, useState } from 'react';
import { Table, Card, Button, Input, Select, Tag, Space, Modal, Form, message, Popconfirm, Descriptions } from 'antd';
import { PlusOutlined, SearchOutlined, EditOutlined, DeleteOutlined, CheckCircleOutlined, PayCircleOutlined, EyeOutlined } from '@ant-design/icons';
import { chargingOrderApi } from '../services/api';
import { formatCurrency, formatDateTime, formatDuration, formatEnergy } from '../utils/format';

const { Option } = Select;

const statusMap: Record<string, { label: string; color: string }> = {
  PENDING: { label: '待处理', color: 'default' },
  CHARGING: { label: '充电中', color: 'processing' },
  COMPLETED: { label: '已完成', color: 'success' },
  CANCELLED: { label: '已取消', color: 'error' },
};

const paymentStatusMap: Record<string, { label: string; color: string }> = {
  UNPAID: { label: '未支付', color: 'warning' },
  PAID: { label: '已支付', color: 'success' },
  REFUNDED: { label: '已退款', color: 'default' },
};

const ChargingOrders: React.FC = () => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [filters, setFilters] = useState({ keyword: '', status: undefined, paymentStatus: undefined });
  const [modalVisible, setModalVisible] = useState(false);
  const [detailModalVisible, setDetailModalVisible] = useState(false);
  const [completeModalVisible, setCompleteModalVisible] = useState(false);
  const [payModalVisible, setPayModalVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState<any>(null);
  const [form] = Form.useForm();
  const [completeForm] = Form.useForm();
  const [payForm] = Form.useForm();

  const fetchData = async (page = 1, pageSize = 10) => {
    try {
      setLoading(true);
      const res = await chargingOrderApi.getList({ page, pageSize, ...filters });
      setData(res.data.data);
      setPagination({
        current: res.data.page,
        pageSize: res.data.pageSize,
        total: res.data.total,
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
  const handleReset = () => setFilters({ keyword: '', status: undefined, paymentStatus: undefined });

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
      await chargingOrderApi.delete(id);
      message.success('删除成功');
      fetchData();
    } catch (error) {
      message.error('删除失败');
    }
  };

  const handleViewDetail = (record: any) => {
    setEditingRecord(record);
    setDetailModalVisible(true);
  };

  const handleComplete = (record: any) => {
    setEditingRecord(record);
    completeForm.resetFields();
    setCompleteModalVisible(true);
  };

  const handlePay = (record: any) => {
    setEditingRecord(record);
    payForm.resetFields();
    setPayModalVisible(true);
  };

  const handleCompleteSubmit = async () => {
    try {
      const values = await completeForm.validateFields();
      await chargingOrderApi.complete(editingRecord.id, values);
      message.success('充电已完成');
      setCompleteModalVisible(false);
      fetchData();
    } catch (error) {
      message.error('操作失败');
    }
  };

  const handlePaySubmit = async () => {
    try {
      const values = await payForm.validateFields();
      await chargingOrderApi.pay(editingRecord.id, values);
      message.success('支付成功');
      setPayModalVisible(false);
      fetchData();
    } catch (error) {
      message.error('支付失败');
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editingRecord) {
        await chargingOrderApi.update(editingRecord.id, values);
        message.success('更新成功');
      } else {
        await chargingOrderApi.create(values);
        message.success('创建成功');
      }
      setModalVisible(false);
      fetchData();
    } catch (error) {
      // 表单验证失败
    }
  };

  const columns = [
    { title: '订单号', dataIndex: 'orderNo', width: 180 },
    { title: '用户', dataIndex: ['user', 'name'] },
    { title: '充电桩', dataIndex: ['pile', 'name'] },
    {
      title: '电量',
      dataIndex: 'energyConsumed',
      render: (v: number) => `${v?.toFixed(2) || 0} kWh`,
    },
    {
      title: '金额',
      dataIndex: 'totalAmount',
      render: (v: number) => formatCurrency(v),
    },
    {
      title: '状态',
      dataIndex: 'status',
      render: (status: string) => <Tag color={statusMap[status]?.color}>{statusMap[status]?.label}</Tag>,
    },
    {
      title: '支付状态',
      dataIndex: 'paymentStatus',
      render: (status: string) => <Tag color={paymentStatusMap[status]?.color}>{paymentStatusMap[status]?.label}</Tag>,
    },
    {
      title: '开始时间',
      dataIndex: 'startTime',
      render: (v: string) => formatDateTime(v),
    },
    {
      title: '操作',
      width: 250,
      render: (_: any, record: any) => (
        <Space>
          <Button type="link" icon={<EyeOutlined />} onClick={() => handleViewDetail(record)}>详情</Button>
          {record.status === 'CHARGING' && (
            <Button type="link" icon={<CheckCircleOutlined />} onClick={() => handleComplete(record)}>完成</Button>
          )}
          {record.status === 'COMPLETED' && record.paymentStatus === 'UNPAID' && (
            <Button type="link" icon={<PayCircleOutlined />} onClick={() => handlePay(record)}>支付</Button>
          )}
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
      <Card style={{ marginBottom: 16 }}>
        <Space wrap>
          <Input
            placeholder="搜索订单号"
            value={filters.keyword}
            onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
            style={{ width: 250 }}
            prefix={<SearchOutlined />}
            allowClear
          />
          <Select
            placeholder="订单状态"
            value={filters.status}
            onChange={(value) => setFilters({ ...filters, status: value })}
            style={{ width: 150 }}
            allowClear
          >
            {Object.entries(statusMap).map(([key, { label }]) => (
              <Option key={key} value={key}>{label}</Option>
            ))}
          </Select>
          <Select
            placeholder="支付状态"
            value={filters.paymentStatus}
            onChange={(value) => setFilters({ ...filters, paymentStatus: value })}
            style={{ width: 150 }}
            allowClear
          >
            {Object.entries(paymentStatusMap).map(([key, { label }]) => (
              <Option key={key} value={key}>{label}</Option>
            ))}
          </Select>
          <Button type="primary" onClick={handleSearch}>搜索</Button>
          <Button onClick={handleReset}>重置</Button>
        </Space>
      </Card>

      <Card
        title="充电订单"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            新增订单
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
        title={editingRecord ? '编辑订单' : '新增订单'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="userId" label="用户ID" rules={[{ required: true }]}>
            <Input type="number" />
          </Form.Item>
          <Form.Item name="pileId" label="充电桩ID" rules={[{ required: true }]}>
            <Input type="number" />
          </Form.Item>
          <Form.Item name="pricePerKwh" label="单价(元/kWh)" rules={[{ required: true }]}>
            <Input type="number" step={0.01} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="订单详情"
        open={detailModalVisible}
        onCancel={() => setDetailModalVisible(false)}
        footer={null}
        width={700}
      >
        {editingRecord && (
          <Descriptions bordered column={2}>
            <Descriptions.Item label="订单号">{editingRecord.orderNo}</Descriptions.Item>
            <Descriptions.Item label="状态">
              <Tag color={statusMap[editingRecord.status]?.color}>{statusMap[editingRecord.status]?.label}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="用户">{editingRecord.user?.name}</Descriptions.Item>
            <Descriptions.Item label="充电桩">{editingRecord.pile?.name}</Descriptions.Item>
            <Descriptions.Item label="开始时间">{formatDateTime(editingRecord.startTime)}</Descriptions.Item>
            <Descriptions.Item label="结束时间">{editingRecord.endTime ? formatDateTime(editingRecord.endTime) : '-'}</Descriptions.Item>
            <Descriptions.Item label="充电时长">{editingRecord.duration ? formatDuration(editingRecord.duration) : '-'}</Descriptions.Item>
            <Descriptions.Item label="充电电量">{editingRecord.energyConsumed ? formatEnergy(editingRecord.energyConsumed) : '-'}</Descriptions.Item>
            <Descriptions.Item label="单价">{editingRecord.pricePerKwh} 元/kWh</Descriptions.Item>
            <Descriptions.Item label="总金额">{editingRecord.totalAmount ? formatCurrency(editingRecord.totalAmount) : '-'}</Descriptions.Item>
            <Descriptions.Item label="支付状态">
              <Tag color={paymentStatusMap[editingRecord.paymentStatus]?.color}>{paymentStatusMap[editingRecord.paymentStatus]?.label}</Tag>
            </Descriptions.Item>
            <Descriptions.Item label="支付方式">{editingRecord.paymentMethod || '-'}</Descriptions.Item>
            <Descriptions.Item label="支付时间">{editingRecord.paidAt ? formatDateTime(editingRecord.paidAt) : '-'}</Descriptions.Item>
            <Descriptions.Item label="创建时间">{formatDateTime(editingRecord.createdAt)}</Descriptions.Item>
          </Descriptions>
        )}
      </Modal>

      <Modal
        title="完成充电"
        open={completeModalVisible}
        onOk={handleCompleteSubmit}
        onCancel={() => setCompleteModalVisible(false)}
        width={600}
      >
        <Form form={completeForm} layout="vertical">
          <Form.Item name="energyConsumed" label="充电电量(kWh)" rules={[{ required: true }]}>
            <Input type="number" step={0.01} />
          </Form.Item>
          <Form.Item name="endMeter" label="结束电表读数(kWh)" rules={[{ required: true }]}>
            <Input type="number" step={0.01} />
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="支付订单"
        open={payModalVisible}
        onOk={handlePaySubmit}
        onCancel={() => setPayModalVisible(false)}
        width={600}
      >
        <Form form={payForm} layout="vertical">
          <Form.Item name="paymentMethod" label="支付方式" rules={[{ required: true }]}>
            <Select>
              <Option value="微信支付">微信支付</Option>
              <Option value="支付宝">支付宝</Option>
              <Option value="银行卡">银行卡</Option>
              <Option value="现金">现金</Option>
            </Select>
          </Form.Item>
        </Form>
        {editingRecord && (
          <div style={{ marginTop: 16, padding: 16, background: '#f5f5f5', borderRadius: 4 }}>
            <p><strong>订单号：</strong>{editingRecord.orderNo}</p>
            <p><strong>充电电量：</strong>{editingRecord.energyConsumed ? formatEnergy(editingRecord.energyConsumed) : '-'}</p>
            <p><strong>应付金额：</strong>{editingRecord.totalAmount ? formatCurrency(editingRecord.totalAmount) : '-'}</p>
          </div>
        )}
      </Modal>
    </div>
  );
};

export default ChargingOrders;
