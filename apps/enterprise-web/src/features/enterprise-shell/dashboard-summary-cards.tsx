'use client';

import Link from 'next/link';
import {
  Alert,
  Badge,
  Button,
  Card,
  Col,
  Empty,
  Flex,
  Row,
  Space,
  Statistic,
  Typography,
} from 'antd';
import {
  AuditOutlined,
  CalendarOutlined,
  EyeOutlined,
  FileDoneOutlined,
  PlusOutlined,
  ReloadOutlined,
  TeamOutlined,
} from '@ant-design/icons';

import type { EnterpriseWorkbenchSummaryViewModel } from '../enterprise-pages/dashboard/workbench-management-adapter';

const dashboardIconMap = {
  applications: <TeamOutlined />,
  interviews: <CalendarOutlined />,
  jobs: <FileDoneOutlined />,
  platform: <AuditOutlined />,
} as const;

const dashboardLoadingCards = [
  { key: 'applications', title: '待处理投递', href: '/applications' },
  { key: 'interviews', title: '面试待办', href: '/interviews' },
  { key: 'jobs', title: '职位概览', href: '/jobs' },
  { key: 'platform', title: '平台提醒', href: '/applications' },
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
    note: '正在读取数据',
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
      <Alert
        showIcon
        type={summary && summary.raw.platformOverrideReminderCount > 0 ? 'warning' : 'info'}
        description={
          summary
            ? `当前有 ${summary.raw.platformOverrideReminderCount} 条平台客服协助处理记录，请在收到的简历中查看状态来源和处理历史。`
            : '正在读取公司工作台数据。'
        }
      />

      <Row gutter={[16, 16]}>
        {cards.map((item) => (
          <Col key={item.key} xs={24} md={12} xl={6}>
            <Card loading={input.loading}>
              <Statistic
                title={item.title}
                value={item.value ?? 0}
                suffix={item.suffix}
                prefix={dashboardIconMap[item.key]}
              />
              <Flex align="center" justify="space-between" gap={12}>
                <Typography.Text type="secondary">{item.note}</Typography.Text>
                <Link href={item.href}>进入</Link>
              </Flex>
            </Card>
          </Col>
        ))}
      </Row>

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

      <Row gutter={[16, 16]}>
        <Col xs={24} xl={16}>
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
        </Col>

        <Col xs={24} xl={8}>
          <Card title="职位概览" loading={input.loading}>
            <Space orientation="vertical" size={10} style={{ width: '100%' }}>
              <OverviewLine label="全部职位" value={summary?.raw.jobs.totalCount} />
              <OverviewLine label="草稿" value={summary?.raw.jobs.draftCount} />
              <OverviewLine label="待审核" value={summary?.raw.jobs.pendingAuditCount} />
              <OverviewLine label="已上架" value={summary?.raw.jobs.publishedCount} />
              <OverviewLine label="已下架" value={summary?.raw.jobs.offlineCount} />
              <Link href="/jobs">进入职位管理</Link>
            </Space>
          </Card>
        </Col>
      </Row>
    </Space>
  );
}

function OverviewLine(input: { label: string; value?: number }) {
  return (
    <Flex align="center" justify="space-between">
      <Typography.Text type="secondary">{input.label}</Typography.Text>
      <Typography.Text strong>{input.value ?? 0}</Typography.Text>
    </Flex>
  );
}
