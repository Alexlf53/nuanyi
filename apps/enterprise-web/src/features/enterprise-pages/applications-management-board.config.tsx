import {
  CalendarOutlined,
  CheckCircleOutlined,
  EyeOutlined,
  FileDoneOutlined,
  FileSearchOutlined,
  ReloadOutlined,
  TeamOutlined,
} from '@ant-design/icons';
import {
  Button,
  Card,
  Col,
  Descriptions,
  Empty,
  Flex,
  Form,
  Input,
  Row,
  Select,
  Space,
  Tooltip,
  Typography,
  type FormInstance,
} from 'antd';
import type { ColumnsType } from 'antd/es/table';
import type { ReactNode } from 'react';
import { ApplicationStatus } from '@nuanyi/shared-kernel';

import {
  deliveryHighestEducationOptions,
  deliveryResumeFieldLabels,
  deliveryStatusMeta,
  deliveryWorkYearsOptions,
  getVisibleDeliveryStatuses,
  resolveDeliveryStatusMeta,
  type DeliveryActionType,
  type DeliveryListQuery,
  type DeliveryRecord,
  type DeliveryStatus,
  type VisibleDeliveryStatus,
} from './applications/delivery-management-adapter';
import {
  ENTERPRISE_FILTER_ACTIONS_CLASS_NAME,
  ENTERPRISE_FILTER_FORM_CLASS_NAME,
  ENTERPRISE_FILTER_GRID_CLASS_NAME,
  ENTERPRISE_FILTER_ITEM_CLASS_NAME,
  ENTERPRISE_FILTER_ITEM_WIDE_CLASS_NAME,
  joinEnterpriseFilterClassNames,
} from './filters/enterprise-filter-layout';

export type DeliveryQueryFormValues = Omit<DeliveryListQuery, 'status'> & {
  status?: VisibleDeliveryStatus | 'all';
};

export const initialDeliveryQuery: DeliveryQueryFormValues = {};

export const deliveryStatusOptions = [
  { label: '全部', value: 'all' },
  ...getVisibleDeliveryStatuses().map((value) => ({
    label: deliveryStatusMeta[value].label,
    value,
  })),
];

export const deliveryExperienceOptions = [
  ...deliveryWorkYearsOptions.map((value) => ({ label: value, value })),
];

export const deliveryEducationOptions = [
  ...deliveryHighestEducationOptions.map((value) => ({ label: value, value })),
];

export function getReadableBoardError(error: unknown, fallback: string) {
  if (!(error instanceof Error)) {
    return fallback;
  }

  const messageText = error.message.trim();
  if (
    !messageText
    || messageText === '加载失败'
    || messageText === '系统错误'
    || !/[\u4e00-\u9fff]/.test(messageText)
  ) {
    return fallback;
  }

  return messageText;
}

export function buildDeliveryActionKey(deliveryId: string, actionType: DeliveryActionType) {
  return `${deliveryId}:${actionType}`;
}

export function isDeliveryActionBusy(
  runningActionKey: string | undefined,
  deliveryId: string,
  actionType?: DeliveryActionType,
) {
  if (!runningActionKey) {
    return false;
  }

  return actionType
    ? runningActionKey === buildDeliveryActionKey(deliveryId, actionType)
    : runningActionKey.startsWith(`${deliveryId}:`);
}

export function shouldShowDeliveryActionInfo(messageText: string) {
  return messageText.includes('待 API')
    || messageText.includes('需开启')
    || messageText.includes('当前状态暂不可执行该操作');
}

export function DeliveryStatusText({ status }: { status: DeliveryStatus }) {
  const meta = resolveDeliveryStatusMeta(status);
  return (
    <Space size={6}>
      <span
        aria-hidden="true"
        style={{
          display: 'inline-block',
          width: 8,
          height: 8,
          borderRadius: 999,
          background: meta.color,
        }}
      />
      <Typography.Text>{meta.label}</Typography.Text>
    </Space>
  );
}

export function DeliveryDetailSection({
  children,
  title,
}: {
  children: ReactNode;
  title: string;
}) {
  return (
    <section className="enterprise-delivery-detail-section">
      <Typography.Text strong className="enterprise-delivery-detail-section-title">
        {title}
      </Typography.Text>
      <div className="enterprise-delivery-detail-section-body">{children}</div>
    </section>
  );
}

export function buildApplicationsSummary(deliveries: DeliveryRecord[]) {
  const pending = deliveries.filter((item) => item.status === ApplicationStatus.Submitted).length;
  const matched = deliveries.filter((item) => item.status === ApplicationStatus.SuitablePendingInvite).length;
  const invited = deliveries.filter((item) => item.status === ApplicationStatus.InterviewInvited).length;
  return {
    total: deliveries.length,
    pending,
    matched,
    invited,
  };
}

export function renderApplicationsSummaryCards(summary: ReturnType<typeof buildApplicationsSummary>) {
  return (
    <Row gutter={[16, 16]}>
      <Col xs={24} md={12} xl={6}>
        <Card>
          <Flex align="center" justify="space-between">
            <Space direction="vertical" size={2}>
              <Typography.Text type="secondary">收到简历</Typography.Text>
              <Typography.Title level={3} style={{ margin: 0 }}>{summary.total}</Typography.Title>
            </Space>
            <TeamOutlined style={{ color: '#1677ff', fontSize: 24 }} />
          </Flex>
        </Card>
      </Col>
      <Col xs={24} md={12} xl={6}>
        <Card>
          <Flex align="center" justify="space-between">
            <Space direction="vertical" size={2}>
              <Typography.Text type="secondary">待处理</Typography.Text>
              <Typography.Title level={3} style={{ margin: 0 }}>{summary.pending}</Typography.Title>
            </Space>
            <FileSearchOutlined style={{ color: '#d48806', fontSize: 24 }} />
          </Flex>
        </Card>
      </Col>
      <Col xs={24} md={12} xl={6}>
        <Card>
          <Flex align="center" justify="space-between">
            <Space direction="vertical" size={2}>
              <Typography.Text type="secondary">合适待邀约</Typography.Text>
              <Typography.Title level={3} style={{ margin: 0 }}>{summary.matched}</Typography.Title>
            </Space>
            <CheckCircleOutlined style={{ color: '#389e0d', fontSize: 24 }} />
          </Flex>
        </Card>
      </Col>
      <Col xs={24} md={12} xl={6}>
        <Card>
          <Flex align="center" justify="space-between">
            <Space direction="vertical" size={2}>
              <Typography.Text type="secondary">已邀约面试</Typography.Text>
              <Typography.Title level={3} style={{ margin: 0 }}>{summary.invited}</Typography.Title>
            </Space>
            <CalendarOutlined style={{ color: '#531dab', fontSize: 24 }} />
          </Flex>
        </Card>
      </Col>
    </Row>
  );
}

export function renderApplicationsFilterForm(input: {
  queryForm: FormInstance<DeliveryQueryFormValues>;
  resumeFieldLabels: typeof deliveryResumeFieldLabels;
  onSearch: (values: DeliveryQueryFormValues) => void;
  onReset: () => void;
}) {
  return (
    <Card>
      <Form<DeliveryQueryFormValues>
        className={ENTERPRISE_FILTER_FORM_CLASS_NAME}
        form={input.queryForm}
        layout="vertical"
        initialValues={{ status: 'all' }}
        onFinish={input.onSearch}
      >
        <div className={ENTERPRISE_FILTER_GRID_CLASS_NAME}>
          <div className={joinEnterpriseFilterClassNames(ENTERPRISE_FILTER_ITEM_CLASS_NAME, ENTERPRISE_FILTER_ITEM_WIDE_CLASS_NAME)}>
            <Form.Item label="职位名称" name="jobTitle">
              <Input placeholder="输入职位名称" allowClear onPressEnter={() => input.queryForm.submit()} />
            </Form.Item>
          </div>
          <div className={joinEnterpriseFilterClassNames(ENTERPRISE_FILTER_ITEM_CLASS_NAME, ENTERPRISE_FILTER_ITEM_WIDE_CLASS_NAME)}>
            <Form.Item label="求职者姓名" name="candidateName">
              <Input placeholder="输入求职者姓名" allowClear onPressEnter={() => input.queryForm.submit()} />
            </Form.Item>
          </div>
          <div className={ENTERPRISE_FILTER_ITEM_CLASS_NAME}>
            <Form.Item label="投递状态" name="status">
              <Select options={deliveryStatusOptions} />
            </Form.Item>
          </div>
          <div className={ENTERPRISE_FILTER_ITEM_CLASS_NAME}>
            <Form.Item label={input.resumeFieldLabels.resumeExperience} name="resumeExperience">
              <Select allowClear placeholder={`全部${input.resumeFieldLabels.resumeExperience}`} options={deliveryExperienceOptions} />
            </Form.Item>
          </div>
          <div className={ENTERPRISE_FILTER_ITEM_CLASS_NAME}>
            <Form.Item label={input.resumeFieldLabels.resumeEducation} name="resumeEducation">
              <Select allowClear placeholder={`全部${input.resumeFieldLabels.resumeEducation}`} options={deliveryEducationOptions} />
            </Form.Item>
          </div>
          <div className={ENTERPRISE_FILTER_ACTIONS_CLASS_NAME}>
            <Form.Item label=" ">
              <Space size={8} wrap>
                <Button type="primary" htmlType="submit" icon={<FileSearchOutlined />}>查询</Button>
                <Button icon={<ReloadOutlined />} onClick={input.onReset}>重置</Button>
              </Space>
            </Form.Item>
          </div>
        </div>
      </Form>
    </Card>
  );
}

export function createApplicationsColumns(input: {
  runningActionKey?: string;
  resumeFieldLabels: typeof deliveryResumeFieldLabels;
  onOpenDetail: (record: DeliveryRecord) => Promise<void>;
  onAction: (record: DeliveryRecord, actionType: DeliveryActionType) => Promise<void>;
}): ColumnsType<DeliveryRecord> {
  return [
    {
      title: '求职者姓名',
      dataIndex: 'candidateName',
      key: 'candidateName',
      width: 150,
      render: (candidateName: string, row: DeliveryRecord) => (
        <Space direction="vertical" size={2}>
          <Typography.Text strong>{candidateName}</Typography.Text>
          <Typography.Text type="secondary">{row.maskedMobile}</Typography.Text>
        </Space>
      ),
    },
    { title: '投递职位', dataIndex: 'jobTitle', key: 'jobTitle', width: 160 },
    { title: '城市', dataIndex: 'city', key: 'city', width: 180 },
    { title: input.resumeFieldLabels.resumeEducation, dataIndex: 'resumeEducation', key: 'resumeEducation', width: 112 },
    { title: input.resumeFieldLabels.resumeExperience, dataIndex: 'resumeExperience', key: 'resumeExperience', width: 112 },
    { title: '投递时间', dataIndex: 'submittedAt', key: 'submittedAt', width: 172 },
    {
      title: '当前状态',
      dataIndex: 'status',
      key: 'status',
      width: 150,
      render: (status: DeliveryStatus) => <DeliveryStatusText status={status} />,
    },
    { title: '最近更新时间', dataIndex: 'updatedAt', key: 'updatedAt', width: 172 },
    {
      title: '操作',
      key: 'actions',
      fixed: 'right',
      width: 164,
      render: (_: unknown, row: DeliveryRecord) => {
        const actionAvailability = row.availableActions;
        return (
          <Space className="enterprise-delivery-action-row" size={0} wrap>
            <Button type="link" onClick={() => void input.onOpenDetail(row)}>查看简历</Button>
            <Tooltip title={actionAvailability.mark_suitable.reason ?? '真实状态流转待 API 接入'}>
              <Button
                type="link"
                disabled={!actionAvailability.mark_suitable.enabled || isDeliveryActionBusy(input.runningActionKey, row.deliveryId)}
                loading={isDeliveryActionBusy(input.runningActionKey, row.deliveryId, 'mark_suitable')}
                onClick={() => void input.onAction(row, 'mark_suitable')}
              >
                合适
              </Button>
            </Tooltip>
            <Tooltip title={actionAvailability.mark_not_suitable.reason ?? '真实状态流转待 API 接入'}>
              <Button
                type="link"
                danger
                disabled={!actionAvailability.mark_not_suitable.enabled || isDeliveryActionBusy(input.runningActionKey, row.deliveryId)}
                loading={isDeliveryActionBusy(input.runningActionKey, row.deliveryId, 'mark_not_suitable')}
                onClick={() => void input.onAction(row, 'mark_not_suitable')}
              >
                不合适
              </Button>
            </Tooltip>
            <Tooltip title={actionAvailability.invite_interview.reason ?? '真实面试 API 待接入'}>
              <Button
                type="link"
                disabled={!actionAvailability.invite_interview.enabled || isDeliveryActionBusy(input.runningActionKey, row.deliveryId)}
                loading={isDeliveryActionBusy(input.runningActionKey, row.deliveryId, 'invite_interview')}
                onClick={() => void input.onAction(row, 'invite_interview')}
              >
                邀约
              </Button>
            </Tooltip>
          </Space>
        );
      },
    },
  ];
}

export function renderApplicationsTableEmpty(input: {
  listErrorMessage?: string;
  submittedFilters: DeliveryQueryFormValues;
  onReload: () => void;
}) {
  return (
    <Empty
      image={Empty.PRESENTED_IMAGE_SIMPLE}
      description={input.listErrorMessage ?? (input.submittedFilters === initialDeliveryQuery ? '暂无简历数据' : '暂无符合条件的简历')}
    >
      {input.listErrorMessage ? (
        <Button icon={<ReloadOutlined />} onClick={input.onReload}>
          重新加载
        </Button>
      ) : null}
    </Empty>
  );
}

export function renderDeliveryDetailContent(input: {
  detailDelivery?: DeliveryRecord;
  detailErrorMessage?: string;
  detailLoading: boolean;
  activeDeliveryId?: string;
  runningActionKey?: string;
  onReloadDetail: (deliveryId: string) => Promise<void>;
  onClose: () => void;
  onAction: (record: DeliveryRecord, actionType: DeliveryActionType) => Promise<void>;
}) {
  const { detailDelivery } = input;
  if (input.detailLoading) {
    return null;
  }

  if (input.detailErrorMessage) {
    return (
      <Empty
        description={input.detailErrorMessage}
        image={Empty.PRESENTED_IMAGE_SIMPLE}
      >
        {input.activeDeliveryId ? (
          <Button icon={<ReloadOutlined />} onClick={() => void input.onReloadDetail(input.activeDeliveryId!)}>
            重试加载
          </Button>
        ) : null}
      </Empty>
    );
  }

  if (!detailDelivery) {
    return <Empty description="暂无简历详情" image={Empty.PRESENTED_IMAGE_SIMPLE} />;
  }

  const actionAvailability = detailDelivery.availableActions;

  return (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      <DeliveryDetailSection title="基础信息">
        <Descriptions column={2} size="small">
          <Descriptions.Item label="姓名">{detailDelivery.candidateName}</Descriptions.Item>
          <Descriptions.Item label="手机号">{detailDelivery.maskedMobile}</Descriptions.Item>
          <Descriptions.Item label="所在城市">{detailDelivery.city}</Descriptions.Item>
          <Descriptions.Item label="认证状态">{detailDelivery.certificationStatus}</Descriptions.Item>
          <Descriptions.Item label="残疾信息">{detailDelivery.disabilityInfo}</Descriptions.Item>
          <Descriptions.Item label="状态来源">{detailDelivery.statusSource}</Descriptions.Item>
          <Descriptions.Item label="简历匹配状态">
            <DeliveryStatusText status={detailDelivery.status} />
          </Descriptions.Item>
          <Descriptions.Item label="面试状态">
            {detailDelivery.interviewState?.label ?? '未进入面试流程'}
          </Descriptions.Item>
          <Descriptions.Item label="状态说明" span={2}>
            {detailDelivery.statusNote ?? '当前仅展示企业端可见的简历匹配状态；平台线索跟进状态不在企业端本地驱动。'}
          </Descriptions.Item>
        </Descriptions>
      </DeliveryDetailSection>

      <DeliveryDetailSection title="求职期望">
        <Descriptions column={2} size="small">
          <Descriptions.Item label="期望职位">{detailDelivery.expectedPosition}</Descriptions.Item>
          <Descriptions.Item label="期望城市">{detailDelivery.expectedCity}</Descriptions.Item>
          <Descriptions.Item label="期望薪资">{detailDelivery.expectedSalary}</Descriptions.Item>
          <Descriptions.Item label="技能标签">{detailDelivery.skills.join('、')}</Descriptions.Item>
        </Descriptions>
      </DeliveryDetailSection>

      <DeliveryDetailSection title="经历摘要">
        <Descriptions column={1} size="small">
          <Descriptions.Item label="教育经历">{detailDelivery.educationSummary}</Descriptions.Item>
          <Descriptions.Item label="工作经历">{detailDelivery.workSummary}</Descriptions.Item>
        </Descriptions>
      </DeliveryDetailSection>

      <DeliveryDetailSection title="无障碍适配">
        <Typography.Text>{detailDelivery.accessibilityTags.join('、') || '暂无'}</Typography.Text>
      </DeliveryDetailSection>

      <DeliveryDetailSection title="附件简历">
        <Flex align="center" justify="space-between" gap={12} wrap>
          <Space>
            <FileDoneOutlined />
            <Typography.Text>{detailDelivery.attachmentResumeName ?? '暂无附件简历'}</Typography.Text>
          </Space>
          <Button disabled icon={<EyeOutlined />}>预览待接入</Button>
        </Flex>
      </DeliveryDetailSection>

      <DeliveryDetailSection title="投递职位信息">
        <Descriptions column={2} size="small">
          <Descriptions.Item label="投递职位">{detailDelivery.jobTitle}</Descriptions.Item>
          <Descriptions.Item label="职位城市">{detailDelivery.jobCity}</Descriptions.Item>
          <Descriptions.Item label="职位薪资">{detailDelivery.jobSalary}</Descriptions.Item>
          <Descriptions.Item label="投递时间">{detailDelivery.submittedAt}</Descriptions.Item>
          <Descriptions.Item label="最近更新">{detailDelivery.updatedAt}</Descriptions.Item>
          <Descriptions.Item label="负责人">{detailDelivery.owner}</Descriptions.Item>
        </Descriptions>
      </DeliveryDetailSection>

      <DeliveryDetailSection title="联系方式与备注">
        <Descriptions column={1} size="small">
          <Descriptions.Item label="联系方式">{detailDelivery.contactVisibilityNote}</Descriptions.Item>
          <Descriptions.Item label="最近备注">{detailDelivery.latestNote}</Descriptions.Item>
        </Descriptions>
      </DeliveryDetailSection>

      <div className="enterprise-delivery-drawer-actions">
        <Button onClick={input.onClose}>关闭</Button>
        <Tooltip title={actionAvailability.mark_suitable.reason ?? '真实状态流转待 API 接入'}>
          <Button
            disabled={!actionAvailability.mark_suitable.enabled || isDeliveryActionBusy(input.runningActionKey, detailDelivery.deliveryId)}
            loading={isDeliveryActionBusy(input.runningActionKey, detailDelivery.deliveryId, 'mark_suitable')}
            onClick={() => void input.onAction(detailDelivery, 'mark_suitable')}
          >
            标记合适
          </Button>
        </Tooltip>
        <Tooltip title={actionAvailability.mark_not_suitable.reason ?? '真实状态流转待 API 接入'}>
          <Button
            danger
            disabled={!actionAvailability.mark_not_suitable.enabled || isDeliveryActionBusy(input.runningActionKey, detailDelivery.deliveryId)}
            loading={isDeliveryActionBusy(input.runningActionKey, detailDelivery.deliveryId, 'mark_not_suitable')}
            onClick={() => void input.onAction(detailDelivery, 'mark_not_suitable')}
          >
            标记不合适
          </Button>
        </Tooltip>
        <Tooltip title={actionAvailability.invite_interview.reason ?? '真实面试 API 待接入'}>
          <Button
            type="primary"
            disabled={!actionAvailability.invite_interview.enabled || isDeliveryActionBusy(input.runningActionKey, detailDelivery.deliveryId)}
            loading={isDeliveryActionBusy(input.runningActionKey, detailDelivery.deliveryId, 'invite_interview')}
            onClick={() => void input.onAction(detailDelivery, 'invite_interview')}
          >
            邀约面试
          </Button>
        </Tooltip>
      </div>
    </Space>
  );
}
