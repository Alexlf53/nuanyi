'use client';

import { Button, Card, Descriptions, Drawer, Empty, Form, Input, Space, Spin, Table, Tabs, Tag, Typography, message } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminPageShell } from '../shared/admin-page-shell';
import { SearchCard } from '../shared/filter-card';
import {
  getEntityDetail,
  getSafeEntityManagementErrorMessage,
  listEntityRows,
  type CandidateEntityDetail,
  type CandidateEntityRow,
  type CompanyEntityDetail,
  type CompanyEntityRow,
  type EntityDetailMap,
  type EntityKind,
  type EntityListQuery,
  type EntityRowMap,
  type JobEntityDetail,
  type JobEntityRow,
} from './candidate-pool-api';

const { Text } = Typography;

type EntityFilterValues = {
  keyword?: string;
};

const entityTabs: Array<{ key: EntityKind; label: string; emptyText: string }> = [
  { key: 'candidate', label: '残疾人', emptyText: '暂无残疾人记录' },
  { key: 'company', label: '企业', emptyText: '暂无企业记录' },
  { key: 'job', label: '职位', emptyText: '暂无职位记录' },
];

function renderStatus(status: { label: string; tone: 'default' | 'processing' | 'success' | 'warning' | 'error' }) {
  return <Tag color={status.tone}>{status.label}</Tag>;
}

function renderFieldList(items: Array<{ label: string; value: string }>) {
  return (
    <Descriptions column={1} size="small" bordered>
      {items.map((item) => (
        <Descriptions.Item key={item.label} label={item.label}>{item.value}</Descriptions.Item>
      ))}
    </Descriptions>
  );
}

export function CandidatesPage() {
  const [activeKind, setActiveKind] = useState<EntityKind>('candidate');
  const [rowsByKind, setRowsByKind] = useState<{
    candidate: CandidateEntityRow[];
    company: CompanyEntityRow[];
    job: JobEntityRow[];
  }>({ candidate: [], company: [], job: [] });
  const [selectedEntityId, setSelectedEntityId] = useState<string | null>(null);
  const [selectedKind, setSelectedKind] = useState<EntityKind | null>(null);
  const [selectedDetail, setSelectedDetail] = useState<EntityDetailMap[EntityKind] | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [readError, setReadError] = useState('');
  const [detailError, setDetailError] = useState('');
  const [submittedQuery, setSubmittedQuery] = useState<EntityListQuery>({});
  const [form] = Form.useForm<EntityFilterValues>();
  const [messageApi, contextHolder] = message.useMessage();

  const loadRows = useCallback(async (kind: EntityKind, query: EntityListQuery = submittedQuery) => {
    setIsLoading(true);
    try {
      const result = await listEntityRows(kind, query);
      setRowsByKind((current) => ({
        ...current,
        [kind]: result.rows,
      }));
      setReadError('');
    } catch (error) {
      setRowsByKind((current) => ({
        ...current,
        [kind]: [],
      }));
      const messageText = getSafeEntityManagementErrorMessage(error);
      setReadError(messageText);
      messageApi.error(messageText);
    } finally {
      setIsLoading(false);
    }
  }, [messageApi, submittedQuery]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadRows(activeKind, submittedQuery);
    }, 0);

    return () => window.clearTimeout(timer);
  }, [activeKind, loadRows, submittedQuery]);

  const openDetail = useCallback(async (kind: EntityKind, entityId: string) => {
    setSelectedEntityId(entityId);
    setSelectedKind(kind);
    setSelectedDetail(null);
    setDetailError('');
    setIsDetailLoading(true);
    try {
      const detail = await getEntityDetail(kind, entityId);
      setSelectedDetail(detail);
    } catch (error) {
      const messageText = getSafeEntityManagementErrorMessage(error, '对象详情加载失败，请稍后重试');
      setDetailError(messageText);
      messageApi.error(messageText);
    } finally {
      setIsDetailLoading(false);
    }
  }, [messageApi]);

  const candidateColumns = useMemo<ColumnsType<CandidateEntityRow>>(
    () => [
      {
        title: '姓名 / 手机号',
        dataIndex: 'name',
        width: 180,
        render: (_, row) => (
          <Space direction="vertical" size={0}>
            <Text strong>{row.name}</Text>
            <Text type="secondary">{row.maskedMobile}</Text>
          </Space>
        ),
      },
      { title: '城市', dataIndex: 'city', width: 100 },
      {
        title: '认证状态',
        dataIndex: 'disabilityCertificationStatus',
        width: 130,
        render: renderStatus,
      },
      { title: '简历摘要', dataIndex: 'resumeSummary', width: 220 },
      { title: '投递摘要', dataIndex: 'applicationSummary', width: 220 },
      { title: '最近更新', dataIndex: 'latestUpdatedAt', width: 170 },
      {
        title: '操作',
        key: 'action',
        width: 120,
        render: (_, row) => <a onClick={() => void openDetail('candidate', row.entityId)}>查看详情</a>,
      },
    ],
    [openDetail],
  );

  const companyColumns = useMemo<ColumnsType<CompanyEntityRow>>(
    () => [
      { title: '企业名称', dataIndex: 'companyName', width: 220 },
      { title: '联系人', dataIndex: 'contactName', width: 120 },
      { title: '联系电话', dataIndex: 'contactMobile', width: 150 },
      {
        title: '入驻状态',
        dataIndex: 'onboardingStatus',
        width: 130,
        render: renderStatus,
      },
      { title: '审核摘要', dataIndex: 'auditSummary', width: 220 },
      { title: '职位摘要', dataIndex: 'jobSummary', width: 220 },
      { title: '最近更新', dataIndex: 'latestUpdatedAt', width: 170 },
      {
        title: '操作',
        key: 'action',
        width: 120,
        render: (_, row) => <a onClick={() => void openDetail('company', row.entityId)}>查看详情</a>,
      },
    ],
    [openDetail],
  );

  const jobColumns = useMemo<ColumnsType<JobEntityRow>>(
    () => [
      { title: '职位名称', dataIndex: 'jobTitle', width: 220 },
      { title: '企业名称', dataIndex: 'companyName', width: 220 },
      { title: '城市', dataIndex: 'city', width: 110 },
      {
        title: '审核状态',
        dataIndex: 'auditStatus',
        width: 130,
        render: renderStatus,
      },
      {
        title: '上架状态',
        dataIndex: 'listingStatus',
        width: 130,
        render: renderStatus,
      },
      { title: '最近更新', dataIndex: 'latestUpdatedAt', width: 170 },
      {
        title: '操作',
        key: 'action',
        width: 120,
        render: (_, row) => <a onClick={() => void openDetail('job', row.entityId)}>查看详情</a>,
      },
    ],
    [openDetail],
  );

  const activeRows = rowsByKind[activeKind] as EntityRowMap[EntityKind][];
  const activeEmptyText = entityTabs.find((tab) => tab.key === activeKind)?.emptyText ?? '暂无记录';

  const handleSearch = () => {
    const nextQuery = { keyword: form.getFieldValue('keyword') };

    setSubmittedQuery(nextQuery);
    void loadRows(activeKind, nextQuery);
  };

  const handleReset = () => {
    form.resetFields();
    setSubmittedQuery({});
    void loadRows(activeKind, {});
  };

  return (
    <AdminPageShell>
      {contextHolder}
      <SearchCard formProps={{ form, onFinish: handleSearch }}>
        <Form.Item label="关键词" name="keyword">
          <Input allowClear placeholder="姓名 / 手机号 / 企业 / 职位" />
        </Form.Item>
        <Space.Compact className="admin-filter-actions">
          <Button type="primary" onClick={() => form.submit()}>
            查询
          </Button>
          <Button onClick={handleReset}>重置</Button>
        </Space.Compact>
      </SearchCard>
      {readError ? <Card><Text type="danger">{readError}</Text></Card> : null}
      <Card title="对象管理" className="admin-page-fill">
        <Tabs
          activeKey={activeKind}
          onChange={(key) => setActiveKind(key as EntityKind)}
          items={entityTabs.map((tab) => ({ key: tab.key, label: tab.label }))}
        />
        {activeKind === 'candidate' ? (
          <Table
            columns={candidateColumns}
            dataSource={rowsByKind.candidate}
            loading={isLoading}
            rowKey="entityId"
            pagination={{ pageSize: 10, showSizeChanger: false }}
            locale={{ emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={activeEmptyText} /> }}
            scroll={{ x: 1160 }}
          />
        ) : null}
        {activeKind === 'company' ? (
          <Table
            columns={companyColumns}
            dataSource={rowsByKind.company}
            loading={isLoading}
            rowKey="entityId"
            pagination={{ pageSize: 10, showSizeChanger: false }}
            locale={{ emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={activeEmptyText} /> }}
            scroll={{ x: 1350 }}
          />
        ) : null}
        {activeKind === 'job' ? (
          <Table
            columns={jobColumns}
            dataSource={rowsByKind.job}
            loading={isLoading}
            rowKey="entityId"
            pagination={{ pageSize: 10, showSizeChanger: false }}
            locale={{ emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={activeEmptyText} /> }}
            scroll={{ x: 1080 }}
          />
        ) : null}
      </Card>
      <Drawer
        title="对象详情"
        width={720}
        open={Boolean(selectedEntityId)}
        onClose={() => {
          setSelectedEntityId(null);
          setSelectedKind(null);
          setSelectedDetail(null);
          setDetailError('');
        }}
      >
        {isDetailLoading ? <Spin /> : null}
        {!isDetailLoading && detailError ? (
          <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={detailError}>
            <Button type="primary" onClick={() => (selectedKind && selectedEntityId ? void openDetail(selectedKind, selectedEntityId) : undefined)}>
              重试
            </Button>
          </Empty>
        ) : null}
        {!isDetailLoading && !detailError && selectedDetail ? (
          <EntityDetailContent kind={selectedKind ?? activeKind} detail={selectedDetail} />
        ) : null}
      </Drawer>
    </AdminPageShell>
  );
}

function EntityDetailContent({ kind, detail }: { kind: EntityKind; detail: EntityDetailMap[EntityKind] }) {
  if (kind === 'candidate') {
    const candidate = detail as CandidateEntityDetail;

    return (
      <Space direction="vertical" size={16} className="admin-page-stack">
        <Card size="small" title="基础信息">{renderFieldList(candidate.basicInfo)}</Card>
        <Card size="small" title="残障认证">{renderFieldList(candidate.disabilitySummary)}</Card>
        <Card size="small" title="简历摘要">{renderFieldList(candidate.resumeSummaryItems)}</Card>
        <Card size="small" title="投递摘要">{renderFieldList(candidate.applicationSummaryItems)}</Card>
      </Space>
    );
  }

  if (kind === 'company') {
    const company = detail as CompanyEntityDetail;

    return (
      <Space direction="vertical" size={16} className="admin-page-stack">
        <Card size="small" title="基础信息">{renderFieldList(company.basicInfo)}</Card>
        <Card size="small" title="入驻摘要">{renderFieldList(company.onboardingSummaryItems)}</Card>
        <Card size="small" title="审核摘要">{renderFieldList(company.auditSummaryItems)}</Card>
        <Card size="small" title="职位摘要">{renderFieldList(company.jobSummaryItems)}</Card>
      </Space>
    );
  }

  const job = detail as JobEntityDetail;

  return (
    <Space direction="vertical" size={16} className="admin-page-stack">
      <Card size="small" title="基础信息">{renderFieldList(job.basicInfo)}</Card>
      <Card size="small" title="企业摘要">{renderFieldList(job.companySummaryItems)}</Card>
      <Card size="small" title="审核摘要">{renderFieldList(job.auditSummaryItems)}</Card>
    </Space>
  );
}
