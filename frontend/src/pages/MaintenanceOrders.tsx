import React, { useEffect, useState } from 'react';
import { Table, Card, Button, Input, Select, Tag, Space, Modal, Form, message, Popconfirm } from 'antd';
import { PlusOutlined, SearchOutlined, EditOutlined, DeleteOutlined, PlayCircleOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { maintenanceOrderApi } from '../services/api';
import { formatCurrency, formatDateTime } from '../utils/format';

const { Option } = Select;
const { TextArea } = Input;

const statusMap: Record<string, { label: string; color: string }> = {
  PENDING: { label: '待处理', color: 'default' },
  ASSIGNED: { label: '已分配', color: 'warning' },
  IN_PROGRESS: { label: '进行中', color: 'processing' },
  COMPLETED: { label: '已完成', color: 'success' },
  CANCELLED: { label: '已取消', color: 'error' },
};

const priorityMap: Record<string, { label: string; color: string }> = {
  LOW: { label: '低', color: 'success' },
  MEDIUM: { label: '中', color: 'warning' },
  HIGH: { label: '高', color: 'orange' },
  URGENT: { label: '紧急', color: 'error' },
};

const MaintenanceOrders: React.FC = () => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [filters, setFilters] = useState({ keyword: '', status: undefined, priority: undefined, assignee: undefined });
  const [modalVisible, setModalVisible] = useState(false);
  const [completeModalVisible, setCompleteModalVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState<any>(null);
  const [form] = Form.useForm();
  const [completeForm] = Form.useForm();

  const fetchData = async (page = 1, pageSize = 10) => {
    try {
      setLoading(true);
      const res = await maintenanceOrderApi.getList({ page, pageSize, ...filters });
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
  const handleReset = () => setFilters({ keyword: '', status: undefined, priority: undefined, assignee: undefined });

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

  const handleStart = async (record: any) => {
    try {
      await maintenanceOrderApi.start(record.id);
      message.success('维修已开始');
      fetchData();
    } catch (error) {
      message.error('操作失败');
    }
  };

  const handleComplete = (record: any) => {
    setEditingRecord(record);
    completeForm.resetFields();
    setCompleteModalVisible(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await maintenanceOrderApi.delete(id);
      message.success('删除成功');
      fetchData();
    } catch (error) {
      message.error('删除失败');
    }
  };

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields();
      if (editingRecord) {
        await maintenanceOrderApi.update(editingRecord.id, values);
        message.success('更新成功');
      } else {
        await maintenanceOrderApi.create(values);
        message.success('创建成功');
      }
      setModalVisible(false);
      fetchData();
    } catch (error) {
      // 表单验证失败
    }
  };

  const handleCompleteSubmit = async () => {
    try {
      const values = await completeForm.validateFields();
      await maintenanceOrderApi.complete(editingRecord.id, values);
      message.success('维修已完成');
      setCompleteModalVisible(false);
      fetchData();
    } catch (error) {
      // 表单验证失败
    }
  };

  const columns = [
    { title: '维修单号', dataIndex: 'orderNo', width: 160 },
    { title: '充电桩', dataIndex: ['pile', 'name'] },
    { title: '维修人员', dataIndex: 'assignee' },
    {
      title: '优先级',
      dataIndex: 'priority',
      render: (priority: string) => <Tag color={priorityMap[priority]?.color}>{priorityMap[priority]?.label}</Tag>,
    },
    {
      title: '状态',
      dataIndex: 'status',
      render: (status: string) => <Tag color={statusMap[status]?.color}>{statusMap[status]?.label}</Tag>,
    },
    {
      title: '费用',
      dataIndex: 'cost',
      render: (v: number) => formatCurrency(v),
    },
    {
      title: '创建时间',
      dataIndex: 'createdAt',
      render: (v: string) => formatDateTime(v),
    },
    {
      title: '操作',
      width: 250,
      render: (_: any, record: any) => (
        <Space>
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>编辑</Button>
          {(record.status === 'PENDING' || record.status === 'ASSIGNED') && (
            <Button type="link" icon={<PlayCircleOutlined />} onClick={() => handleStart(record)}>开始</Button>
          )}
          {record.status === 'IN_PROGRESS' && (
            <Button type="link" icon={<CheckCircleOutlined />} onClick={() => handleComplete(record)}>完成</Button>
          )}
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
            placeholder="搜索维修单号/描述"
            value={filters.keyword}
            onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
            style={{ width: 250 }}
            prefix={<SearchOutlined />}
            allowClear
          />
          <Select
            placeholder="状态"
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
            placeholder="优先级"
            value={filters.priority}
            onChange={(value) => setFilters({ ...filters, priority: value })}
            style={{ width: 150 }}
            allowClear
          >
            {Object.entries(priorityMap).map(([key, { label }]) => (
              <Option key={key} value={key}>{label}</Option>
            ))}
          </Select>
          <Button type="primary" onClick={handleSearch}>搜索</Button>
          <Button onClick={handleReset}>重置</Button>
        </Space>
      </Card>

      <Card
        title="维修派单"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            新增维修单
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
        title={editingRecord ? '编辑维修单' : '新增维修单'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="pileId" label="充电桩ID" rules={[{ required: true }]}>
            <Input type="number" />
          </Form.Item>
          <Form.Item name="faultReportId" label="关联故障ID">
            <Input type="number" />
          </Form.Item>
          <Form.Item name="assignee" label="维修人员">
            <Input />
          </Form.Item>
          <Form.Item name="description" label="维修描述" rules={[{ required: true }]}>
            <TextArea rows={4} />
          </Form.Item>
          <Form.Item name="priority" label="优先级" rules={[{ required: true }]}>
            <Select>
              {Object.entries(priorityMap).map(([key, { label }]) => (
                <Option key={key} value={key}>{label}</Option>
              ))}
            </Select>
          </Form.Item>
        </Form>
      </Modal>

      <Modal
        title="完成维修"
        open={completeModalVisible}
        onOk={handleCompleteSubmit}
        onCancel={() => setCompleteModalVisible(false)}
        width={600}
      >
        <Form form={completeForm} layout="vertical">
          <Form.Item name="cost" label="维修费用" rules={[{ required: true }]}>
            <Input type="number" step={0.01} />
          </Form.Item>
          <Form.Item name="materials" label="使用材料">
            <Input />
          </Form.Item>
          <Form.Item name="notes" label="备注说明" rules={[{ required: true }]}>
            <TextArea rows={4} placeholder="请输入维修完成说明..." />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default MaintenanceOrders;
