'use client';

import Link from 'next/link';
import {
  Badge,
  Button,
  Card,
  Col,
  Divider,
  Empty,
  Flex,
  Row,
  Space,
  Statistic,
  Typography,
} from 'antd';
import {
  CalendarOutlined,
  EyeOutlined,
  FileDoneOutlined,
  PlusOutlined,
  ReloadOutlined,
  TeamOutlined,
} from '@ant-design/icons';

import type { EnterpriseWorkbenchSummaryViewModel } from '../enterprise-pages/dashboard/workbench-management-adapter';

const dashboardIconMap = {
  draftJobs: <FileDoneOutlined />,
  pendingAuditJobs: <FileDoneOutlined />,
  publishedJobs: <FileDoneOutlined />,
  submittedApplications: <TeamOutlined />,
  viewedApplications: <TeamOutlined />,
  suitableApplications: <TeamOutlined />,
  processingApplications: <TeamOutlined />,
  pendingInterviews: <CalendarOutlined />,
  todayInterviews: <CalendarOutlined />,
} as const;

const dashboardLoadingCards = [
  { key: 'draftJobs', stage: 'jobs', title: '草稿' },
  { key: 'pendingAuditJobs', stage: 'jobs', title: '待审核' },
  { key: 'publishedJobs', stage: 'jobs', title: '已上架' },
  { key: 'submittedApplications', stage: 'applications', title: '待查看简历' },
  { key: 'viewedApplications', stage: 'applications', title: '已查看待处理' },
  { key: 'processingApplications', stage: 'applications', title: '继续处理中' },
  { key: 'suitableApplications', stage: 'applications', title: '合适待邀约' },
  { key: 'pendingInterviews', stage: 'interviews', title: '待确认面试' },
  { key: 'todayInterviews', stage: 'interviews', title: '今日面试' },
] as const;

const dashboardFunnelStages = [
  { key: 'jobs', label: '职位发布' },
  { key: 'applications', label: '简历处理' },
  { key: 'interviews', label: '面试安排' },
] as const;

export function DashboardSummaryCards(input: {
  loading: boolean;
  errorMessage?: string;
  summary?: EnterpriseWorkbenchSummaryViewModel;
  onReload: () => void;
}) {
  if (input.errorMessage) {
    return (
      <Card>
        <Empty
          image={Empty.PRESENTED_IMAGE_SIMPLE}
          description={input.errorMessage}
        >
          <Button icon={<ReloadOutlined />} onClick={input.onReload}>
            重新加载
          </Button>
        </Empty>
      </Card>
    );
  }

  const summary = input.summary;
  const cards = summary?.cards ?? dashboardLoadingCards.map((item) => ({
    ...item,
    value: undefined,
    suffix: '',
  }));

  if (!input.loading && !summary) {
    return (
      <Card>
        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无工作台数据">
          <Space wrap>
            <Button type="primary" href="/jobs/new">发布职位</Button>
            <Button href="/applications">查看收到的简历</Button>
          </Space>
        </Empty>
      </Card>
    );
  }

  return (
    <Space orientation="vertical" size={16} style={{ width: '100%' }}>
      <Row gutter={[16, 16]} className="enterprise-dashboard-main-grid">
        <Col xs={24} xl={16}>
          <Space orientation="vertical" size={16} style={{ width: '100%' }}>
            <Card title="数据概览">
              <Space orientation="vertical" size={24} style={{ width: '100%' }}>
                {dashboardFunnelStages.map((stage, index) => (
                  <section key={stage.key} className="enterprise-dashboard-funnel-stage" aria-label={stage.label}>
                    <Typography.Text strong className="enterprise-dashboard-funnel-stage-title">
                      {stage.label}
                    </Typography.Text>
                    <Flex wrap gap={12}>
                      {cards.filter((item) => item.stage === stage.key).map((item) => (
                        <Card key={item.key} loading={input.loading} className="enterprise-dashboard-overview-card">
                          <Statistic
                            title={item.title}
                            value={item.value ?? 0}
                            suffix={item.suffix}
                            prefix={dashboardIconMap[item.key]}
                          />
                        </Card>
                      ))}
                    </Flex>
                    {index < dashboardFunnelStages.length - 1 ? <Divider style={{ margin: '20px 0 0' }} /> : null}
                  </section>
                ))}
              </Space>
            </Card>
            <Card
              title="待办入口"
              loading={input.loading}
              extra={<Button icon={<ReloadOutlined />} onClick={input.onReload}>刷新</Button>}
            >
              {summary ? (
                <Space orientation="vertical" size={0} style={{ width: '100%' }}>
                {(summary?.todoItems ?? []).map((item) => (
                  <Flex
                    key={item.key}
                    align="flex-start"
                    justify="space-between"
                    gap={16}
                    style={{ padding: '14px 0', borderBottom: '1px solid #f0f0f0' }}
                  >
                    <Flex align="flex-start" gap={12}>
                      <Badge status={item.status} />
                      <Space orientation="vertical" size={2}>
                        <Typography.Text strong>{item.title}</Typography.Text>
                        <Typography.Text type="secondary">{item.description}</Typography.Text>
                      </Space>
                    </Flex>
                    <Link href={item.href}>去处理</Link>
                  </Flex>
                ))}
                </Space>
              ) : (
                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="正在读取待办入口" />
              )}
            </Card>
          </Space>
        </Col>
        <Col xs={24} xl={8}>
          <Space orientation="vertical" size={16} style={{ width: '100%' }}>
            <Card title="快捷功能">
              <Space wrap>
                <Button icon={<EyeOutlined />} href="/applications">
                  查看简历
                </Button>
                <Button type="primary" icon={<PlusOutlined />} href="/jobs/new">
                  快捷发布职位
                </Button>
              </Space>
            </Card>
            <Card title="消息通知">
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无内容" />
            </Card>
            <Card title="操作文档">
              <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="暂无内容" />
            </Card>
          </Space>
        </Col>
      </Row>
    </Space>
  );
}
