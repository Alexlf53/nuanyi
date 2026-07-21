'use client';

import { HistoryOutlined, ReloadOutlined, SearchOutlined } from '@ant-design/icons';
import { Alert, Button, Card, Col, Form, Input, Row, Select, Space, Table, Tag, Typography, message } from 'antd';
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
import { SearchCard } from '../shared/filter-card';
import { InfoPanel } from '../shared/info-panel';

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
      <Space size={8} wrap>
        <Button
          type="primary"
          icon={<ReloadOutlined />}
          loading={loading}
          onClick={() => void loadLogs({ ...form.getFieldsValue(), page: pagination.page, pageSize: pagination.pageSize })}
        >
          重新拉取
        </Button>
      </Space>
      <SearchCard<OperationLogQuery>
        cardClassName="admin-filter-card"
        formProps={{ form, layout: 'inline', onFinish: handleSearch }}
        rowClassName="admin-filter-form"
      >
        <Form.Item label="关键词" name="keyword"><Input prefix={<SearchOutlined />} placeholder="按操作者、操作或对象筛选" /></Form.Item>
        <Form.Item label="模块" name="module"><Select placeholder="全部模块" options={[{ value: 'all', label: '全部模块' }, { value: 'audit', label: '审核中心' }, { value: 'lead', label: '线索管理' }, { value: 'risk', label: '风控中心' }]} /></Form.Item>
        <Form.Item label="结果" name="result"><Select placeholder="全部结果" options={[{ value: 'all', label: '全部结果' }, { value: 'success', label: '成功' }, { value: 'failed', label: '失败' }]} /></Form.Item>
        <Form.Item className="admin-filter-actions"><Button type="primary" htmlType="submit" icon={<SearchOutlined />}>查询</Button></Form.Item>
      </SearchCard>
      <Row gutter={[16, 16]} className="admin-page-fill">
        <Col xs={24} xl={17}>
          <Card title="日志列表" className="admin-fill-card">
            {errorMessage ? <Alert type="error" showIcon message={errorMessage} /> : null}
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
        </Col>
        <Col xs={24} xl={7}>
          <InfoPanel
            title="审计提醒"
            icon={<HistoryOutlined />}
            items={[
              { key: 'log-a', title: '高危操作', detail: '权限、导出和配置变更必须可追溯。', tag: <Tag color="red">重点</Tag> },
              { key: 'log-b', title: '查询留痕', detail: '涉及敏感材料查看应记录用途。', tag: <Tag color="blue">审计</Tag> },
              { key: 'log-c', title: '状态变更', detail: '列表同时展示操作前状态与操作后状态。', tag: <Tag color="gold">状态</Tag> },
              { key: 'log-d', title: '时间记录', detail: '关键操作按发生时间倒序查看。', tag: <Tag>时间</Tag> },
            ]}
          />
        </Col>
      </Row>
    </AdminPageShell>
  );
}
