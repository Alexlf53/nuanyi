'use client';

import {
  BookOutlined,
  CalendarOutlined,
  FileSearchOutlined,
  ReloadOutlined,
  SafetyCertificateOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import { Alert, Badge, Button, Card, Col, Divider, Empty, Flex, Row, Space, Statistic, Typography } from 'antd';
import Link from 'next/link';
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { AdminCardLoadingSkeleton, AdminInlineLoadingState } from '../shared/admin-loading-state';
import { AdminPageShell } from '../shared/admin-page-shell';
import { fetchDashboardSummary, getSafeDashboardSummaryErrorMessage } from './dashboard-api';
import type { DashboardSummary, DashboardTodoCard, DashboardTodoTone } from './dashboard-contract';

const { Text } = Typography;

type DashboardTask = {
  key: string;
  task: string;
  description: string;
  priority: string;
  status: string;
  href: string;
};

type DashboardOverviewSection = {
  key: string;
  title: string;
  items: DashboardTodoCard[];
};

type DashboardDocCard = {
  key: string;
  title: string;
  detail: string;
};

const todoTonePriorityMap: Record<DashboardTodoTone, string> = {
  info: '普通',
  warning: '关注',
  danger: '高',
};

const dashboardOverviewIconMap: Record<string, ReactNode> = {
  'company-onboarding-pending': <SafetyCertificateOutlined />,
  'disability-certification-pending': <SafetyCertificateOutlined />,
  'job-posting-pending': <SafetyCertificateOutlined />,
  'application-leads-pending-assignment': <TeamOutlined />,
  'application-leads-pending-follow': <TeamOutlined />,
  'application-leads-following': <TeamOutlined />,
  'interviews-pending-confirmation': <CalendarOutlined />,
  'interviews-pending-interview': <CalendarOutlined />,
};

const dashboardQuickActions = [
  { key: 'company-audit', label: '公司入驻审核', href: '/audit/company-onboarding?tab=pending' },
  { key: 'lead-pool', label: '线索池', href: '/leads' },
  { key: 'company-members', label: '企业会员', href: '/members/company' },
  { key: 'disabled-members', label: '残疾人会员', href: '/members/disability' },
] as const;

const dashboardDocs: DashboardDocCard[] = [
  {
    key: 'audit-guide',
    title: '审核处理说明',
    detail: '统一查看公司入驻、残疾证与职位审核的处理口径。',
  },
  {
    key: 'lead-guide',
    title: '线索跟进说明',
    detail: '覆盖待分配、待跟进和跟进中线索的日常处理路径。',
  },
  {
    key: 'member-guide',
    title: '会员管理说明',
    detail: '用于核对企业会员、残疾人会员的等级查看与变更入口。',
  },
] as const;

const dashboardTaskActionTitleMap: Record<string, string> = {
  'company-onboarding-pending': '处理公司入驻审核',
  'disability-certification-pending': '处理残疾证审核',
  'job-posting-pending': '处理职位发布审核',
  'application-leads-pending-assignment': '分配投递线索',
  'application-leads-pending-follow': '跟进已分配线索',
  'application-leads-following': '继续跟进投递线索',
  'interviews-pending-confirmation': '确认面试安排',
  'interviews-pending-interview': '处理面试记录',
};

function toDashboardTasks(summary: DashboardSummary): DashboardTask[] {
  return [...summary.auditTodos, ...summary.leadTodos, ...summary.interviewTodos]
    .filter((item) => item.count > 0)
    .map((item) => ({
      key: item.key,
      task: dashboardTaskActionTitleMap[item.key] ?? `处理${item.title}`,
      description: item.description,
      priority: todoTonePriorityMap[item.tone],
      status: `${item.count}${item.unit}`,
      href: item.href,
    }));
}

function renderTodoCard(item: DashboardTodoCard) {
  return (
    <Card key={item.key} className="admin-dashboard-overview-card">
      <Statistic
        title={item.title}
        value={item.count}
        suffix={item.unit}
        prefix={dashboardOverviewIconMap[item.key] ?? <FileSearchOutlined />}
        valueStyle={item.tone === 'danger' ? { color: '#D83B01' } : undefined}
      />
      <Text type="secondary">{item.description}</Text>
    </Card>
  );
}

function renderDashboardError(errorMessage: string, onReload: () => void) {
  return (
    <Alert
      type="error"
      showIcon
      message={errorMessage}
      action={(
        <Button size="small" danger onClick={() => void onReload()}>
          重新加载
        </Button>
      )}
    />
  );
}

export function DashboardPage() {
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [errorMessage, setErrorMessage] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const dashboardTasks = useMemo(() => summary ? toDashboardTasks(summary) : [], [summary]);
  const dashboardOverviewSections = useMemo<DashboardOverviewSection[]>(() => (
    summary
      ? [
          { key: 'audit', title: '审核', items: summary.auditTodos.filter((item) => item.count > 0) },
          { key: 'lead-follow-up', title: '跟进', items: [...summary.leadTodos, ...summary.interviewTodos].filter((item) => item.count > 0) },
        ].filter((section) => section.items.length > 0)
      : []
  ), [summary]);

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
      {isLoading && !summary && !errorMessage ? (
        <AdminInlineLoadingState
          title="正在加载工作台数据"
          description="页面框架和操作入口已就绪，待办统计读取完成后会自动显示。"
        />
      ) : null}
      <Row gutter={[16, 16]} align="stretch" className="admin-page-fill">
        <Col xs={24} xl={16}>
          <Space orientation="vertical" size={16} className="admin-page-stack" style={{ width: '100%' }}>
            <Card title="数据概览" className="admin-fill-card">
              {errorMessage ? (
                renderDashboardError(errorMessage, loadSummary)
              ) : isLoading && !summary ? (
                <Space orientation="vertical" size={24} style={{ width: '100%' }}>
                  {[
                    { key: 'audit', title: '审核', items: 3 },
                    { key: 'lead-follow-up', title: '跟进', items: 5 },
                  ].map((section, index) => (
                    <section key={section.key} aria-label={section.title}>
                      <Text strong className="admin-dashboard-section-title">{section.title}</Text>
                      <Flex wrap gap={12} className="admin-dashboard-overview-grid">
                        {Array.from({ length: section.items }, (_, itemIndex) => (
                          <Card key={`${section.key}-loading-${itemIndex}`} className="admin-dashboard-overview-card">
                            <AdminCardLoadingSkeleton rows={2} />
                          </Card>
                        ))}
                      </Flex>
                      {index === 0 ? <Divider style={{ margin: '20px 0 0' }} /> : null}
                    </section>
                  ))}
                </Space>
              ) : summary ? (
                <Space orientation="vertical" size={24} style={{ width: '100%' }}>
                  {dashboardOverviewSections.map((section, index) => (
                    <section key={section.key} aria-label={section.title}>
                      <Text strong className="admin-dashboard-section-title">{section.title}</Text>
                      <Flex wrap gap={12} className="admin-dashboard-overview-grid">
                        {section.items.map((item) => renderTodoCard(item))}
                      </Flex>
                      {index === 0 ? <Divider style={{ margin: '20px 0 0' }} /> : null}
                    </section>
                  ))}
                </Space>
              ) : (
                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无工作台待办数据" />
              )}
            </Card>
            <Card
              title="待办入口"
              extra={<Button icon={<ReloadOutlined />} onClick={() => void loadSummary()}>刷新</Button>}
              className="admin-fill-card"
            >
              {errorMessage ? (
                renderDashboardError(errorMessage, loadSummary)
              ) : isLoading && !summary ? (
                <AdminCardLoadingSkeleton
                  title="正在加载待办入口"
                  description="待办队列读取完成后会自动展示当前需要处理的任务。"
                  rows={4}
                />
              ) : dashboardTasks.length > 0 ? (
                <Space orientation="vertical" size={0} style={{ width: '100%' }}>
                  {dashboardTasks.map((item) => (
                    <Flex
                      key={item.key}
                      align="flex-start"
                      justify="space-between"
                      gap={16}
                      className="admin-dashboard-todo-item"
                    >
                      <Flex align="flex-start" gap={12}>
                        <Badge status={item.priority === '高' ? 'error' : item.priority === '关注' ? 'warning' : 'processing'} />
                        <Space orientation="vertical" size={4} className="admin-dashboard-todo-copy">
                          <Text strong>{item.task}</Text>
                          <Text type="secondary">{item.description}</Text>
                        </Space>
                      </Flex>
                      <Space size={12} className="admin-dashboard-todo-action">
                        <Text type="secondary">{`${item.status}待处理`}</Text>
                        <Link href={item.href}>去处理</Link>
                      </Space>
                    </Flex>
                  ))}
                </Space>
              ) : (
                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无工作台待办数据" />
              )}
            </Card>
          </Space>
        </Col>
        <Col xs={24} xl={8}>
          <Space orientation="vertical" size={16} className="admin-page-stack" style={{ width: '100%' }}>
            <Card title="快捷功能" className="admin-fill-card">
              <Space wrap>
                {dashboardQuickActions.map((action) => (
                  <Button
                    key={action.key}
                    type={action.key === 'company-audit' ? 'primary' : 'default'}
                    icon={<FileSearchOutlined />}
                    href={action.href}
                  >
                    {action.label}
                  </Button>
                ))}
              </Space>
            </Card>
            <Card title="操作文档" className="admin-fill-card">
              <Space orientation="vertical" size={0} style={{ width: '100%' }}>
                {dashboardDocs.map((item, index) => (
                  <div key={item.key} className="admin-dashboard-doc-item">
                    <Space orientation="vertical" size={2}>
                      <Space size={8}>
                        <BookOutlined className="admin-dashboard-doc-icon" />
                        <Text strong>{item.title}</Text>
                      </Space>
                      <Text type="secondary">{item.detail}</Text>
                    </Space>
                    {index < dashboardDocs.length - 1 ? <Divider style={{ margin: '14px 0' }} /> : null}
                  </div>
                ))}
              </Space>
            </Card>
          </Space>
        </Col>
      </Row>
    </AdminPageShell>
  );
}
