'use client';

import { EditOutlined, HistoryOutlined, ReloadOutlined } from '@ant-design/icons';
import type { CompanyMemberTierCode, MemberTierOptionDto } from '@nuanyi/shared-kernel';
import { Alert, Button, Card, Descriptions, Empty, Form, Modal, Select, Space, Table, Tag, Typography, message } from 'antd';
import type { ColumnsType, TablePaginationConfig } from 'antd/es/table';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminInlineLoadingState } from '../shared/admin-loading-state';
import {
  fetchCompanyMembers,
  fetchCompanyMemberTierChangeLogs,
  fetchCompanyMemberTierOptions,
  getSafeAdminCompanyMemberErrorMessage,
  updateCompanyMemberTier,
  type CompanyMemberListItem,
  type CompanyMemberListViewModel,
  type CompanyMemberTierChangeLog,
  type CompanyMemberTierChangeLogList,
} from './admin-company-member-client';
import { AdminPageShell } from '../shared/admin-page-shell';

const { Text } = Typography;

const defaultList: CompanyMemberListViewModel = {
  items: [],
  pagination: { page: 1, pageSize: 20, totalItems: 0, totalPages: 0 },
};

const defaultLogs: CompanyMemberTierChangeLogList = {
  items: [],
  pagination: { page: 1, pageSize: 10, totalItems: 0, totalPages: 0 },
};

function formatDateTime(value: string) {
  const timestamp = Date.parse(value);
  if (Number.isNaN(timestamp)) {
    return value;
  }

  return new Intl.DateTimeFormat('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(timestamp);
}

const companyMemberColumns = (
  pendingCompanyId: string,
  onEdit: (record: CompanyMemberListItem) => Promise<void>,
  onViewLogs: (record: CompanyMemberListItem) => Promise<void>,
): ColumnsType<CompanyMemberListItem> => [
  {
    title: '企业全称',
    dataIndex: 'companyName',
    render: (value, record) => (
      <Space direction="vertical" size={0}>
        <Text strong>{value}</Text>
        <Text type="secondary">{record.companyShortName}</Text>
      </Space>
    ),
  },
  {
    title: '统一社会信用代码',
    dataIndex: 'unifiedSocialCreditCode',
  },
  {
    title: '当前等级',
    dataIndex: 'currentTier',
    render: (currentTier: CompanyMemberListItem['currentTier']) => (
      <Tag color="gold">{currentTier.name}</Tag>
    ),
  },
  {
    title: '最近更新时间',
    dataIndex: 'latestUpdatedAt',
    render: (value: string) => formatDateTime(value),
  },
  {
    title: '操作',
    key: 'actions',
    render: (_, record) => (
      <Space size={4} wrap>
        <Button
          type="link"
          icon={<EditOutlined />}
          loading={pendingCompanyId === `${record.key}:edit`}
          onClick={() => void onEdit(record)}
        >
          编辑等级
        </Button>
        <Button
          type="link"
          icon={<HistoryOutlined />}
          loading={pendingCompanyId === `${record.key}:logs`}
          onClick={() => void onViewLogs(record)}
        >
          变更记录
        </Button>
      </Space>
    ),
  },
];

const tierChangeLogColumns: ColumnsType<CompanyMemberTierChangeLog> = [
  {
    title: '操作人',
    dataIndex: 'operatorName',
    render: (value, record) => (
      <Space direction="vertical" size={0}>
        <Text strong>{value}</Text>
        <Text type="secondary">{record.operatorAccountId}</Text>
      </Space>
    ),
  },
  {
    title: '操作时间',
    dataIndex: 'operatedAt',
    render: (value: string) => formatDateTime(value),
  },
  {
    title: '变更前等级',
    dataIndex: 'fromTier',
    render: (value: CompanyMemberTierChangeLog['fromTier']) => <Tag>{value.name}</Tag>,
  },
  {
    title: '变更后等级',
    dataIndex: 'toTier',
    render: (value: CompanyMemberTierChangeLog['toTier']) => <Tag color="gold">{value.name}</Tag>,
  },
];

export function CompanyMembersPage() {
  const [editForm] = Form.useForm<{ tierCode: CompanyMemberTierCode }>();
  const [messageApi, contextHolder] = message.useMessage();
  const [listData, setListData] = useState<CompanyMemberListViewModel>(defaultList);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pendingCompanyId, setPendingCompanyId] = useState('');
  const [editingCompany, setEditingCompany] = useState<CompanyMemberListItem | null>(null);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [tierOptions, setTierOptions] = useState<MemberTierOptionDto<CompanyMemberTierCode>[]>([]);
  const [logModalOpen, setLogModalOpen] = useState(false);
  const [logCompany, setLogCompany] = useState<CompanyMemberListItem | null>(null);
  const [logLoading, setLogLoading] = useState(false);
  const [logErrorMessage, setLogErrorMessage] = useState<string | null>(null);
  const [logData, setLogData] = useState<CompanyMemberTierChangeLogList>(defaultLogs);

  const loadCompanyMembers = useCallback(async (page = listData.pagination.page, pageSize = listData.pagination.pageSize) => {
    setLoading(true);
    setErrorMessage(null);

    try {
      const nextData = await fetchCompanyMembers({ page, pageSize });
      setListData(nextData);
    } catch (error) {
      setListData((current) => ({
        items: [],
        pagination: {
          ...current.pagination,
          page,
          pageSize,
          totalItems: 0,
          totalPages: 0,
        },
      }));
      const safeMessage = getSafeAdminCompanyMemberErrorMessage(error, 'list');
      setErrorMessage(safeMessage);
      messageApi.error(safeMessage);
    } finally {
      setLoading(false);
    }
  }, [listData.pagination.page, listData.pagination.pageSize, messageApi]);

  useEffect(() => {
    void loadCompanyMembers(defaultList.pagination.page, defaultList.pagination.pageSize);
  }, [loadCompanyMembers]);

  const loadTierChangeLogs = useCallback(async (company: CompanyMemberListItem, page = 1, pageSize = 10) => {
    setLogLoading(true);
    setLogErrorMessage(null);

    try {
      const nextData = await fetchCompanyMemberTierChangeLogs(company.key, page, pageSize);
      setLogData(nextData);
    } catch (error) {
      setLogData((current) => ({
        items: [],
        pagination: {
          ...current.pagination,
          page,
          pageSize,
          totalItems: 0,
          totalPages: 0,
        },
      }));
      const safeMessage = getSafeAdminCompanyMemberErrorMessage(error, 'logs');
      setLogErrorMessage(safeMessage);
      messageApi.error(safeMessage);
    } finally {
      setLogLoading(false);
    }
  }, [messageApi]);

  const tierSelectOptions = useMemo(
    () => tierOptions.map((item) => ({ value: item.code, label: item.name })),
    [tierOptions],
  );

  const handleOpenEditModal = async (record: CompanyMemberListItem) => {
    setPendingCompanyId(`${record.key}:edit`);
    try {
      const options = await fetchCompanyMemberTierOptions();
      setTierOptions(options);
      setEditingCompany(record);
      editForm.setFieldsValue({ tierCode: record.currentTier.code });
      setEditModalOpen(true);
    } catch (error) {
      const safeMessage = getSafeAdminCompanyMemberErrorMessage(error, 'tiers');
      setErrorMessage(safeMessage);
      messageApi.error(safeMessage);
    } finally {
      setPendingCompanyId('');
    }
  };

  const handleSaveTier = async () => {
    if (!editingCompany) {
      return;
    }

    const values = await editForm.validateFields();
    setSaving(true);
    try {
      await updateCompanyMemberTier(editingCompany.key, values.tierCode);
      setEditModalOpen(false);
      setEditingCompany(null);
      editForm.resetFields();
      messageApi.success('会员等级已保存');
      await loadCompanyMembers(listData.pagination.page, listData.pagination.pageSize);
    } catch (error) {
      const safeMessage = getSafeAdminCompanyMemberErrorMessage(error, 'update');
      setErrorMessage(safeMessage);
      messageApi.error(safeMessage);
    } finally {
      setSaving(false);
    }
  };

  const handleOpenLogs = async (record: CompanyMemberListItem) => {
    setPendingCompanyId(`${record.key}:logs`);
    setLogCompany(record);
    setLogModalOpen(true);
    setLogData(defaultLogs);

    try {
      await loadTierChangeLogs(record);
    } finally {
      setPendingCompanyId('');
    }
  };

  const handleTableChange = (nextPagination: TablePaginationConfig) => {
    void loadCompanyMembers(nextPagination.current ?? 1, nextPagination.pageSize ?? listData.pagination.pageSize);
  };

  const handleLogTableChange = (nextPagination: TablePaginationConfig) => {
    if (!logCompany) {
      return;
    }

    void loadTierChangeLogs(logCompany, nextPagination.current ?? 1, nextPagination.pageSize ?? logData.pagination.pageSize);
  };

  return (
    <AdminPageShell>
      {contextHolder}
      <Space align="center" style={{ justifyContent: 'space-between', width: '100%' }}>
        <Space direction="vertical" size={0}>
          <Text strong>公司会员</Text>
          <Text type="secondary">当前页面直接消费企业会员真实 API，不回退本地 mock 列表或私有等级配置。</Text>
        </Space>
        <Button
          type="primary"
          icon={<ReloadOutlined />}
          loading={loading}
          onClick={() => void loadCompanyMembers(listData.pagination.page, listData.pagination.pageSize)}
        >
          重新拉取
        </Button>
      </Space>
      {loading && listData.items.length === 0 && !errorMessage ? (
        <AdminInlineLoadingState
          title="正在加载公司会员列表"
          description="保留当前标题、表头和分页结构，数据读取完成后会自动填充列表。"
        />
      ) : null}

      <Card title="会员列表" extra={<Text type="secondary">共 {listData.pagination.totalItems} 家公司</Text>}>
        {errorMessage ? <Alert type="error" showIcon message={errorMessage} style={{ marginBottom: 16 }} /> : null}
        <Table
          columns={companyMemberColumns(pendingCompanyId, handleOpenEditModal, handleOpenLogs)}
          dataSource={listData.items}
          loading={loading}
          rowKey="key"
          locale={{
            emptyText: errorMessage
              ? '公司会员列表加载失败或当前无权限访问。'
              : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无公司会员数据" />,
          }}
          pagination={{
            current: listData.pagination.page,
            pageSize: listData.pagination.pageSize,
            total: listData.pagination.totalItems,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
          onChange={handleTableChange}
          size="middle"
        />
      </Card>

      <Modal
        title={editingCompany ? `编辑会员等级：${editingCompany.companyName}` : '编辑会员等级'}
        open={editModalOpen}
        onOk={() => void handleSaveTier()}
        onCancel={() => {
          setEditModalOpen(false);
          setEditingCompany(null);
          editForm.resetFields();
        }}
        confirmLoading={saving}
        okText="保存"
        cancelText="取消"
      >
        <Space direction="vertical" size={16} style={{ width: '100%' }}>
          {editingCompany ? (
            <Descriptions size="small" column={1} bordered>
              <Descriptions.Item label="企业全称">{editingCompany.companyName}</Descriptions.Item>
              <Descriptions.Item label="企业简称">{editingCompany.companyShortName}</Descriptions.Item>
              <Descriptions.Item label="统一社会信用代码">{editingCompany.unifiedSocialCreditCode}</Descriptions.Item>
            </Descriptions>
          ) : null}
          <Form form={editForm} layout="vertical">
            <Form.Item label="会员等级" name="tierCode" rules={[{ required: true, message: '请选择会员等级' }]}>
              <Select placeholder="请选择会员等级" options={tierSelectOptions} />
            </Form.Item>
          </Form>
        </Space>
      </Modal>

      <Modal
        title={logCompany ? `等级变更记录：${logCompany.companyName}` : '等级变更记录'}
        open={logModalOpen}
        onCancel={() => {
          setLogModalOpen(false);
          setLogCompany(null);
          setLogData(defaultLogs);
          setLogErrorMessage(null);
        }}
        footer={null}
        width={860}
      >
        {logErrorMessage ? <Alert type="error" showIcon message={logErrorMessage} style={{ marginBottom: 16 }} /> : null}
        <Table
          columns={tierChangeLogColumns}
          dataSource={logData.items}
          loading={logLoading}
          rowKey="key"
          locale={{
            emptyText: logErrorMessage
              ? '等级变更记录加载失败，请稍后重试。'
              : <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无等级变更记录" />,
          }}
          pagination={{
            current: logData.pagination.page,
            pageSize: logData.pagination.pageSize,
            total: logData.pagination.totalItems,
            showSizeChanger: true,
            showTotal: (total) => `共 ${total} 条`,
          }}
          onChange={handleLogTableChange}
          size="middle"
        />
      </Modal>
    </AdminPageShell>
  );
}
