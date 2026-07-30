'use client';

import { SearchOutlined } from '@ant-design/icons';
import { Button, Card, Form, Input, Select, Space, Table, Tag, Typography, message } from 'antd';
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table';
import { useCallback, useEffect, useState } from 'react';
import {
  fetchOperationLogs,
  getOperationLogErrorMessage,
  type OperationLogPagination,
  type OperationLogQuery,
  type OperationLogRow,
} from './operation-log-api';
import { AdminPageShell } from '../shared/admin-page-shell';
import { AdminErrorToast } from '../../admin-error-toast';
import { SearchCard } from '../shared/filter-card';

const { Text } = Typography;
const defaultPagination: OperationLogPagination = { page: 1, pageSize: 20, totalItems: 0, totalPages: 0 };

const logColumns: ColumnsType<OperationLogRow> = [
  {
    title: '操作者 / 模块',
    dataIndex: 'operatorName',
    render: (operatorName, record) => (
      <Space orientation="vertical" size={0}>
        <Text strong>{operatorName}</Text>
        <Text type="secondary">{record.module}</Text>
      </Space>
    ),
  },
  {
    title: '操作 / 对象',
    dataIndex: 'action',
    render: (action, record) => (
      <Space orientation="vertical" size={0}>
        <Text strong>{action}</Text>
        <Text type="secondary">{record.target}</Text>
      </Space>
    ),
  },
  {
    title: '前后状态',
    key: 'statusChange',
    render: (_, record) => (
      <Space orientation="vertical" size={0}>
        <Text type="secondary">前：{record.beforeStatus}</Text>
        <Text>后：{record.afterStatus}</Text>
      </Space>
    ),
  },
  {
    title: '结果',
    dataIndex: 'result',
    render: (result) => <Tag color={result === '成功' || result === 'success' ? 'green' : 'gold'}>{result}</Tag>,
  },
  { title: '时间', dataIndex: 'createdAt' },
];

export function LogsPage() {
  const [form] = Form.useForm<OperationLogQuery>();
  const [messageApi, contextHolder] = message.useMessage();
  const [rows, setRows] = useState<OperationLogRow[]>([]);
  const [pagination, setPagination] = useState<OperationLogPagination>(defaultPagination);
  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadLogs = useCallback(async (query: OperationLogQuery) => {
    setLoading(true);
    setErrorMessage(null);

    try {
      const data = await fetchOperationLogs(query);
      setRows(data.items);
      setPagination(data.pagination);
    } catch (error) {
      const safeMessage = getOperationLogErrorMessage(error);
      setRows([]);
      setPagination((current) => ({
        page: query.page ?? current.page,
        pageSize: query.pageSize ?? current.pageSize,
        totalItems: 0,
        totalPages: 0,
      }));
      setErrorMessage(safeMessage);
      messageApi.error(safeMessage);
    } finally {
      setLoading(false);
    }
  }, [messageApi]);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadLogs(defaultPagination), 0);
    return () => window.clearTimeout(timer);
  }, [loadLogs]);

  const handleSearch = (values: OperationLogQuery) => {
    void loadLogs({ ...values, page: 1, pageSize: pagination.pageSize });
  };

  const handleTablePageChange = (nextPagination: TablePaginationConfig) => {
    void loadLogs({
      ...form.getFieldsValue(),
      page: nextPagination.current ?? 1,
      pageSize: nextPagination.pageSize ?? pagination.pageSize,
    });
  };

  return (
    <AdminPageShell>
      {contextHolder}
      <SearchCard<OperationLogQuery>
        cardClassName="admin-filter-card"
        formProps={{ form, layout: 'inline', onFinish: handleSearch }}
        gridLayout={{ columns: 4 }}
        rowClassName="admin-filter-form"
      >
        <Form.Item label="关键词" name="keyword"><Input prefix={<SearchOutlined />} placeholder="按操作者、操作或对象筛选" /></Form.Item>
        <Form.Item label="模块" name="module"><Select placeholder="全部模块" options={[{ value: 'all', label: '全部模块' }, { value: 'audit', label: '审核中心' }, { value: 'lead', label: '线索管理' }, { value: 'risk', label: '风控中心' }]} /></Form.Item>
        <Form.Item label="结果" name="result"><Select placeholder="全部结果" options={[{ value: 'all', label: '全部结果' }, { value: 'success', label: '成功' }, { value: 'failed', label: '失败' }]} /></Form.Item>
        <Form.Item className="admin-filter-actions"><Button type="primary" htmlType="submit" icon={<SearchOutlined />}>查询</Button></Form.Item>
      </SearchCard>
      <Card title="日志列表" className="admin-fill-card">
            <AdminErrorToast content={errorMessage} />
            <Table
              columns={logColumns}
              dataSource={rows}
              loading={loading}
              locale={{ emptyText: errorMessage ? '操作日志加载失败，请稍后重试。' : '当前筛选下暂无操作日志。' }}
              pagination={{
                current: pagination.page,
                pageSize: pagination.pageSize,
                total: pagination.totalItems,
                showSizeChanger: true,
                showTotal: (total) => `共 ${total} 条`,
              }}
              onChange={handleTablePageChange}
              size="middle"
            />
      </Card>
    </AdminPageShell>
  );
}
