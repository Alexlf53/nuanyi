'use client';

import { ClockCircleOutlined, FileSearchOutlined, ReloadOutlined } from '@ant-design/icons';
import { Alert, Button, Card, Col, Empty, Row, Space, Statistic, Table, Tag, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AdminCardLoadingSkeleton, AdminInlineLoadingState, AdminPanelLoadingCard } from '../shared/admin-loading-state';
import { AdminPageShell } from '../shared/admin-page-shell';
import { AdminTableActionButton, AdminTableActionRow } from '../shared/admin-table-action-row';
import { InfoPanel } from '../shared/info-panel';
import { fetchDashboardSummary, getSafeDashboardSummaryErrorMessage } from './dashboard-api';
import type { DashboardReminder, DashboardSummary, DashboardTodoCard, DashboardTodoTone } from './dashboard-contract';

const { Text } = Typography;

type DashboardTask = {
  key: string;
  task: string;
  object: string;
  owner: string;
  due: string;
  priority: string;
  status: string;
  href: string;
};

const todoToneColorMap: Record<DashboardTodoTone, string> = {
  info: 'blue',
  warning: 'gold',
  danger: 'red',
};

const todoTonePriorityMap: Record<DashboardTodoTone, string> = {
  info: '普通',
  warning: '关注',
  danger: '高',
};

function toDashboardTasks(summary: DashboardSummary): DashboardTask[] {
  return [...summary.auditTodos, ...summary.leadTodos, ...summary.interviewTodos].map((item) => ({
    key: item.key,
    task: item.title,
    object: item.description,
    owner: '平台运营',
    due: summary.updatedAt,
    priority: todoTonePriorityMap[item.tone],
    status: item.count > 0 ? `${item.count}${item.unit}` : '暂无',
    href: item.href,
  }));
}

function buildReminderTag(item: DashboardReminder) {
  return <Tag color={todoToneColorMap[item.tone]}>{item.tone === 'danger' ? '异常' : item.tone === 'warning' ? '提醒' : '待办'}</Tag>;
}

function renderTodoCard(item: DashboardTodoCard) {
  return (
    <Card
      key={item.key}
      extra={<Link href={item.href}>查看</Link>}
    >
      <Statistic title={item.title} value={item.count} suffix={item.unit} valueStyle={item.tone === 'danger' ? { color: '#D83B01' } : undefined} />
      <Text type="secondary">{item.description}</Text>
    </Card>
  );
}

const dashboardColumns: ColumnsType<DashboardTask> = [
  {
    title: '待办任务',
    dataIndex: 'task',
    render: (task, record) => (
      <Space orientation="vertical" size={0}>
        <Text strong>{task}</Text>
        <Text type="secondary">{record.object}</Text>
      </Space>
    ),
  },
  { title: '负责人', dataIndex: 'owner' },
  { title: '截止时间', dataIndex: 'due' },
  {
    title: '优先级',
    dataIndex: 'priority',
    render: (priority) => <Tag color={priority === '高' ? 'red' : priority === '关注' ? 'gold' : 'blue'}>{priority}</Tag>,
  },
  {
    title: '状态',
    dataIndex: 'status',
    render: (status) => <Tag color={status === '暂无' ? 'default' : 'blue'}>{status}</Tag>,
  },
  {
    title: '操作',
    key: 'action',
    render: (_, record) => (
      <AdminTableActionRow>
        <AdminTableActionButton href={record.href}>处理</AdminTableActionButton>
      </AdminTableActionRow>
    ),
  },
];

export function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const dashboardTasks = useMemo(() => summary ? toDashboardTasks(summary) : [], [summary]);

  const loadSummary = useCallback(async () => {
    setIsLoading(true);
    try {
      const nextSummary = await fetchDashboardSummary();
      setSummary(nextSummary);
      setErrorMessage('');
    } catch (error) {
      setSummary(null);
      setErrorMessage(getSafeDashboardSummaryErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadSummary();
  }, [loadSummary]);

  return (
    <AdminPageShell>
      <Space size={8} wrap>
        <Button icon={<ReloadOutlined />} loading={isLoading} onClick={() => void loadSummary()}>刷新</Button>
        <Button type="primary" icon={<FileSearchOutlined />} href="/audit/company-onboarding?tab=pending">进入待办</Button>
      </Space>
      {isLoading && !summary && !errorMessage ? (
        <AdminInlineLoadingState
          title="正在加载工作台数据"
          description="页面框架和操作入口已就绪，待办统计与提醒读取完成后会自动显示。"
        />
      ) : null}
      <Row gutter={[16, 16]}>
        {errorMessage ? null : isLoading && !summary ? (
          Array.from({ length: 4 }, (_, index) => (
            <Col key={`dashboard-loading-${index}`} xs={24} md={12} xl={6}>
              <Card>
                <AdminCardLoadingSkeleton rows={2} />
              </Card>
            </Col>
          ))
        ) : summary
          ? [...summary.auditTodos, ...summary.leadTodos, ...summary.interviewTodos].map((item) => (
              <Col key={item.key} xs={24} md={12} xl={6}>{renderTodoCard(item)}</Col>
            ))
          : (
              <Col span={24}>
                <Card>
                  <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无工作台待办数据" />
                </Card>
              </Col>
            )}
      </Row>
      <Row gutter={[16, 16]} align="stretch" className="admin-page-fill">
        <Col xs={24} xl={17}>
          <Card title="今日平台待办" extra={<Button type="link" href="/audit/company-onboarding?tab=pending">查看全部</Button>} className="admin-fill-card">
            {errorMessage ? (
              <Alert
                type="error"
                showIcon
                message={errorMessage}
                action={(
                  <Button size="small" danger onClick={() => void loadSummary()}>
                    重新加载
                  </Button>
                )}
              />
            ) : (
              <Table
                columns={dashboardColumns}
                dataSource={dashboardTasks}
                loading={isLoading}
                pagination={false}
                size="middle"
                locale={{ emptyText: <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无工作台待办数据" /> }}
              />
            )}
          </Card>
        </Col>
        <Col xs={24} xl={7}>
          {errorMessage ? null : isLoading && !summary ? (
            <AdminPanelLoadingCard title={<Space><ClockCircleOutlined />运营提醒</Space>} />
          ) : (
            <InfoPanel
              title="运营提醒"
              icon={<ClockCircleOutlined />}
              items={(summary?.exceptionAlerts ?? []).map((item) => ({
                key: item.key,
                title: item.title,
                detail: item.detail,
                tag: buildReminderTag(item),
                href: item.href,
              }))}
            />
          )}
        </Col>
      </Row>
    </AdminPageShell>
  );
}
