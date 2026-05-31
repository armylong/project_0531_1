import React, { useEffect, useState } from 'react';
import { Table, Card, Button, Input, Select, Tag, Space, Modal, Form, message, Popconfirm } from 'antd';
import { PlusOutlined, SearchOutlined, EditOutlined, DeleteOutlined, CheckCircleOutlined } from '@ant-design/icons';
import { faultReportApi } from '../services/api';
import { formatDateTime } from '../utils/format';

const { Option } = Select;
const { TextArea } = Input;

const faultTypeMap: Record<string, { label: string; color: string }> = {
  HARDWARE: { label: '硬件故障', color: 'red' },
  SOFTWARE: { label: '软件故障', color: 'orange' },
  NETWORK: { label: '网络故障', color: 'blue' },
  POWER: { label: '电源故障', color: 'purple' },
  OTHER: { label: '其他', color: 'default' },
};

const statusMap: Record<string, { label: string; color: string }> = {
  PENDING: { label: '待处理', color: 'error' },
  ASSIGNED: { label: '已分配', color: 'warning' },
  PROCESSING: { label: '处理中', color: 'processing' },
  RESOLVED: { label: '已解决', color: 'success' },
  CLOSED: { label: '已关闭', color: 'default' },
};

const priorityMap: Record<string, { label: string; color: string }> = {
  LOW: { label: '低', color: 'success' },
  MEDIUM: { label: '中', color: 'warning' },
  HIGH: { label: '高', color: 'orange' },
  URGENT: { label: '紧急', color: 'error' },
};

const FaultReports: React.FC = () => {
  const [data, setData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({ current: 1, pageSize: 10, total: 0 });
  const [filters, setFilters] = useState({ keyword: '', faultType: undefined, status: undefined, priority: undefined });
  const [modalVisible, setModalVisible] = useState(false);
  const [resolveModalVisible, setResolveModalVisible] = useState(false);
  const [editingRecord, setEditingRecord] = useState<any>(null);
  const [form] = Form.useForm();
  const [resolveForm] = Form.useForm();

  const fetchData = async (page = 1, pageSize = 10) => {
    try {
      setLoading(true);
      const res = await faultReportApi.getList({ page, pageSize, ...filters });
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
  const handleReset = () => setFilters({ keyword: '', faultType: undefined, status: undefined, priority: undefined });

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

  const handleResolve = (record: any) => {
    setEditingRecord(record);
    resolveForm.resetFields();
    setResolveModalVisible(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await faultReportApi.delete(id);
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
        await faultReportApi.update(editingRecord.id, values);
        message.success('更新成功');
      } else {
        await faultReportApi.create(values);
        message.success('创建成功');
      }
      setModalVisible(false);
      fetchData();
    } catch (error) {
      // 表单验证失败
    }
  };

  const handleResolveSubmit = async () => {
    try {
      const values = await resolveForm.validateFields();
      await faultReportApi.resolve(editingRecord.id, values.resolution);
      message.success('故障已解决');
      setResolveModalVisible(false);
      fetchData();
    } catch (error) {
      // 表单验证失败
    }
  };

  const columns = [
    { title: '故障编号', dataIndex: 'reportNo', width: 160 },
    { title: '充电桩', dataIndex: ['pile', 'name'] },
    {
      title: '故障类型',
      dataIndex: 'faultType',
      render: (type: string) => <Tag color={faultTypeMap[type]?.color}>{faultTypeMap[type]?.label}</Tag>,
    },
    { title: '描述', dataIndex: 'description', ellipsis: true },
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
      title: '上报时间',
      dataIndex: 'reportedAt',
      render: (v: string) => formatDateTime(v),
    },
    {
      title: '操作',
      width: 200,
      render: (_: any, record: any) => (
        <Space>
          <Button type="link" icon={<EditOutlined />} onClick={() => handleEdit(record)}>编辑</Button>
          {record.status !== 'RESOLVED' && record.status !== 'CLOSED' && (
            <Button type="link" icon={<CheckCircleOutlined />} onClick={() => handleResolve(record)}>解决</Button>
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
            placeholder="搜索故障编号/描述"
            value={filters.keyword}
            onChange={(e) => setFilters({ ...filters, keyword: e.target.value })}
            style={{ width: 250 }}
            prefix={<SearchOutlined />}
            allowClear
          />
          <Select
            placeholder="故障类型"
            value={filters.faultType}
            onChange={(value) => setFilters({ ...filters, faultType: value })}
            style={{ width: 150 }}
            allowClear
          >
            {Object.entries(faultTypeMap).map(([key, { label }]) => (
              <Option key={key} value={key}>{label}</Option>
            ))}
          </Select>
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
        title="故障上报"
        extra={
          <Button type="primary" icon={<PlusOutlined />} onClick={handleAdd}>
            上报故障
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
        title={editingRecord ? '编辑故障' : '上报故障'}
        open={modalVisible}
        onOk={handleSubmit}
        onCancel={() => setModalVisible(false)}
        width={600}
      >
        <Form form={form} layout="vertical">
          <Form.Item name="pileId" label="充电桩ID" rules={[{ required: true }]}>
            <Input type="number" />
          </Form.Item>
          <Form.Item name="faultType" label="故障类型" rules={[{ required: true }]}>
            <Select>
              {Object.entries(faultTypeMap).map(([key, { label }]) => (
                <Option key={key} value={key}>{label}</Option>
              ))}
            </Select>
          </Form.Item>
          <Form.Item name="description" label="故障描述" rules={[{ required: true }]}>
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
        title="解决故障"
        open={resolveModalVisible}
        onOk={handleResolveSubmit}
        onCancel={() => setResolveModalVisible(false)}
        width={600}
      >
        <Form form={resolveForm} layout="vertical">
          <Form.Item name="resolution" label="解决方案" rules={[{ required: true }]}>
            <TextArea rows={4} placeholder="请输入故障解决方案..." />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
};

export default FaultReports;
