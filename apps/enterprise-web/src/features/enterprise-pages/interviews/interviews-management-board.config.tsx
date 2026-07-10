import { CalendarOutlined, CheckCircleOutlined, ClockCircleOutlined, FileSearchOutlined, TeamOutlined, VideoCameraOutlined } from '@ant-design/icons';
import { Button, Card, Col, Empty, Form, Input, Row, Select, Space, Statistic, Tag, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';

import {
  getInterviewActionDescriptors,
  getInterviewMethodLabel,
  interviewMethodOptions,
  interviewStatusOptions,
  type InterviewActionDescriptor,
  type InterviewListQuery,
  type InterviewRecord,
} from './interview-management-adapter';
import { InterviewActionRow } from './interview-action-row';
import { InterviewStatusPanel } from './interview-status-panel';
import {
  ENTERPRISE_FILTER_ACTIONS_CLASS_NAME,
  ENTERPRISE_FILTER_ITEM_CLASS_NAME,
  ENTERPRISE_FILTER_ITEM_WIDE_CLASS_NAME,
  joinEnterpriseFilterClassNames,
} from '../filters/enterprise-filter-layout';
import { EnterpriseSearchCard } from '../filters/enterprise-search-card';

const summaryIconMap = {
  today: <CalendarOutlined />,
  pending_confirmation: <ClockCircleOutlined />,
  pending_interview: <TeamOutlined />,
  passed: <CheckCircleOutlined />,
  not_passed: <CheckCircleOutlined />,
  exception: <ClockCircleOutlined />,
} as const;

export const interviewInitialQuery: InterviewListQuery = {
  status: 'all',
  method: 'all',
};

export function renderInterviewSummaryCards(
  interviewSummaries: Array<{ key: 'today' | 'pending_confirmation' | 'pending_interview' | 'passed' | 'not_passed' | 'exception'; title: string; value: number; suffix: string }>,
) {
  return (
    <Row gutter={[16, 16]}>
      {interviewSummaries.map((item) => (
        <Col key={item.key} xs={24} md={12} xl={6}>
          <Card>
            <Statistic title={item.title} value={item.value} suffix={item.suffix} prefix={summaryIconMap[item.key]} />
          </Card>
        </Col>
      ))}
    </Row>
  );
}

export function renderInterviewFilterForm(input: {
  queryForm: ReturnType<typeof Form.useForm<InterviewListQuery>>[0];
  onSearch: (values: InterviewListQuery) => void;
  onReset: () => void;
}) {
  return (
    <EnterpriseSearchCard<InterviewListQuery>
      form={input.queryForm}
      initialValues={interviewInitialQuery}
      onFinish={input.onSearch}
    >
          <div className={joinEnterpriseFilterClassNames(ENTERPRISE_FILTER_ITEM_CLASS_NAME, ENTERPRISE_FILTER_ITEM_WIDE_CLASS_NAME)}>
            <Form.Item label="面试关键词" name="keyword">
              <Input placeholder="搜索求职者、职位或负责人" allowClear onPressEnter={() => input.queryForm.submit()} />
            </Form.Item>
          </div>
          <div className={ENTERPRISE_FILTER_ITEM_CLASS_NAME}>
            <Form.Item label="面试状态" name="status">
              <Select placeholder="全部状态" allowClear options={interviewStatusOptions} />
            </Form.Item>
          </div>
          <div className={ENTERPRISE_FILTER_ITEM_CLASS_NAME}>
            <Form.Item label="面试方式" name="method">
              <Select placeholder="全部方式" allowClear options={interviewMethodOptions} />
            </Form.Item>
          </div>
          <div className={ENTERPRISE_FILTER_ACTIONS_CLASS_NAME}>
            <Form.Item label=" ">
              <Space>
                <Button type="primary" icon={<FileSearchOutlined />} htmlType="submit">
                  查询
                </Button>
                <Button onClick={input.onReset}>
                  重置
                </Button>
              </Space>
            </Form.Item>
          </div>
    </EnterpriseSearchCard>
  );
}

export function createInterviewColumns(input: {
  runningActionKey?: string;
  onExecute: (interviewId: string, action: InterviewActionDescriptor) => Promise<void>;
  onOpenDetail: (interviewId: string) => void;
}): ColumnsType<InterviewRecord> {
  return [
    {
      title: '求职者',
      dataIndex: 'candidateName',
      key: 'candidateName',
      width: 144,
      render: (candidateName: string, row: InterviewRecord) => (
        <Space direction="vertical" size={2}>
          <Typography.Text strong>{candidateName}</Typography.Text>
          <Typography.Text type="secondary">{row.round}</Typography.Text>
        </Space>
      ),
    },
    { title: '面试职位', dataIndex: 'jobTitle', key: 'jobTitle', width: 156 },
    { title: '地点/链接', dataIndex: 'locationSummary', key: 'locationSummary', width: 188 },
    {
      title: '方式',
      dataIndex: 'method',
      key: 'method',
      width: 132,
      render: (method: InterviewRecord['method']) => (
        <Tag icon={method === 'video' ? <VideoCameraOutlined /> : undefined}>
          {getInterviewMethodLabel(method)}
        </Tag>
      ),
    },
    { title: '面试时间', dataIndex: 'scheduledAt', key: 'scheduledAt', width: 168 },
    {
      title: '状态',
      dataIndex: 'status',
      key: 'status',
      width: 150,
      render: (status: InterviewRecord['status']) => <InterviewStatusPanel status={status} variant="compact" />,
    },
    { title: '状态来源', dataIndex: 'statusSource', key: 'statusSource', width: 112 },
    {
      title: '最近动作',
      dataIndex: 'latestActionSummary',
      key: 'latestActionSummary',
      width: 220,
      render: (latestActionSummary: string) => (
        <Typography.Text type="secondary">{latestActionSummary}</Typography.Text>
      ),
    },
    { title: '负责人', dataIndex: 'owner', key: 'owner', width: 132 },
    {
      title: '操作',
      key: 'actions',
      fixed: 'right',
      width: 164,
      render: (_: unknown, row: InterviewRecord) => (
        <InterviewActionRow
          actions={getInterviewActionDescriptors(row.status)}
          interviewId={row.interviewId}
          runningActionKey={input.runningActionKey}
          onExecute={input.onExecute}
          prefix={(
            <Button type="link" onClick={() => input.onOpenDetail(row.interviewId)}>
              查看
            </Button>
          )}
        />
      ),
    },
  ];
}

export function renderInterviewTableEmpty(input: {
  listErrorMessage?: string;
  onReload: () => void;
}) {
  return (
    <Empty
      image={Empty.PRESENTED_IMAGE_SIMPLE}
      description={input.listErrorMessage ?? '暂无面试记录'}
    >
      {input.listErrorMessage ? (
        <Button onClick={input.onReload}>
          重新加载
        </Button>
      ) : (
        <Button type="primary" href="/applications">
          从收到的简历发起邀约
        </Button>
      )}
    </Empty>
  );
}

export function renderInterviewActionButtons(input: {
  status: InterviewRecord['status'];
  interviewId: string;
  runningActionKey?: string;
  onExecute: (interviewId: string, action: InterviewActionDescriptor) => Promise<void>;
}) {
  return (
    <InterviewActionRow
      actions={getInterviewActionDescriptors(input.status)}
      interviewId={input.interviewId}
      runningActionKey={input.runningActionKey}
      onExecute={input.onExecute}
    />
  );
}
