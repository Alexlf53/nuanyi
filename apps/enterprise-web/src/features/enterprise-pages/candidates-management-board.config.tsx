import { EyeOutlined, FileDoneOutlined, FileSearchOutlined, ReloadOutlined } from '@ant-design/icons';
import { Button, Descriptions, Empty, Form, Input, Space, Typography } from 'antd';
import type { ColumnsType } from 'antd/es/table';

import { EnterpriseDetailLoading } from '../enterprise-shell/enterprise-loading-state';
import type { CandidateListQuery, CandidateRecord } from './candidates/candidate-contract';
import { DeliveryDetailSection } from './applications-management-board.config';
import { EnterpriseSearchCard } from './filters/enterprise-search-card';

export type CandidateQueryFormValues = CandidateListQuery;

export const initialCandidateQuery: CandidateQueryFormValues = { page: 1, pageSize: 10 };

export function getReadableCandidateBoardError(error: unknown, fallback: string) {
  if (!(error instanceof Error)) {
    return fallback;
  }

  const messageText = error.message.trim();
  if (!messageText || !/[\u4e00-\u9fff]/.test(messageText)) {
    return fallback;
  }

  return messageText;
}

export function CandidateFilterForm(input: {
  queryForm: ReturnType<typeof Form.useForm<CandidateQueryFormValues>>[0];
  onSearch: (values: CandidateQueryFormValues) => void;
  onReset: () => void;
}) {
  return (
    <EnterpriseSearchCard<CandidateQueryFormValues>
      form={input.queryForm}
      initialValues={initialCandidateQuery}
      onFinish={input.onSearch}
    >
      <div className="enterprise-filter-item enterprise-filter-item-wide">
        <Form.Item label="关键词" name="keyword">
          <Input placeholder="搜索姓名、意向职位或城市" allowClear onPressEnter={() => input.queryForm.submit()} />
        </Form.Item>
      </div>
      <div className="enterprise-filter-actions">
        <Form.Item label=" ">
          <Space size={8} wrap>
            <Button type="primary" htmlType="submit" icon={<FileSearchOutlined />}>查询</Button>
            <Button icon={<ReloadOutlined />} onClick={input.onReset}>重置</Button>
          </Space>
        </Form.Item>
      </div>
    </EnterpriseSearchCard>
  );
}

export function createCandidateColumns(input: {
  onOpenDetail: (candidate: CandidateRecord) => Promise<void>;
}): ColumnsType<CandidateRecord> {
  return [
    {
      title: '候选人',
      dataIndex: 'candidateName',
      key: 'candidateName',
      width: 156,
      render: (candidateName: string, row: CandidateRecord) => (
        <Space direction="vertical" size={2}>
          <Typography.Text strong>{candidateName}</Typography.Text>
          <Typography.Text type="secondary">{row.maskedMobile}</Typography.Text>
        </Space>
      ),
    },
    { title: '所在城市', dataIndex: 'city', key: 'city', width: 180 },
    { title: '最高学历', dataIndex: 'highestEducation', key: 'highestEducation', width: 112 },
    { title: '工作年限', dataIndex: 'workYears', key: 'workYears', width: 112 },
    { title: '意向职位', dataIndex: 'expectedPosition', key: 'expectedPosition', width: 160 },
    { title: '意向城市', dataIndex: 'expectedCity', key: 'expectedCity', width: 160 },
    { title: '期望薪资', dataIndex: 'expectedSalary', key: 'expectedSalary', width: 160 },
    {
      title: '操作',
      key: 'actions',
      fixed: 'right',
      width: 132,
      render: (_: unknown, row: CandidateRecord) => (
        <Button type="link" icon={<EyeOutlined />} onClick={() => void input.onOpenDetail(row)}>
          查看简历
        </Button>
      ),
    },
  ];
}

export function CandidateTableEmpty(input: {
  listErrorMessage?: string;
  submittedFilters: CandidateQueryFormValues;
  onReload: () => void;
}) {
  return (
    <Empty
      image={Empty.PRESENTED_IMAGE_SIMPLE}
      description={input.listErrorMessage ?? (input.submittedFilters.keyword ? '暂无符合条件的人才' : '暂无人才数据')}
    >
      {input.listErrorMessage ? (
        <Button icon={<ReloadOutlined />} onClick={input.onReload}>
          重新加载
        </Button>
      ) : null}
    </Empty>
  );
}

export function renderCandidateDetailContent(input: {
  detailCandidate?: CandidateRecord;
  detailErrorMessage?: string;
  detailLoading: boolean;
  activeCandidateId?: string;
  onReloadDetail: (candidateId: string) => Promise<void>;
}) {
  const { detailCandidate } = input;
  if (input.detailLoading) {
    return <EnterpriseDetailLoading />;
  }

  if (input.detailErrorMessage) {
    return (
      <Empty description={input.detailErrorMessage} image={Empty.PRESENTED_IMAGE_SIMPLE}>
        {input.activeCandidateId ? (
          <Button icon={<ReloadOutlined />} onClick={() => void input.onReloadDetail(input.activeCandidateId!)}>
            重试加载
          </Button>
        ) : null}
      </Empty>
    );
  }

  if (!detailCandidate) {
    return <Empty description="暂无简历详情" image={Empty.PRESENTED_IMAGE_SIMPLE} />;
  }

  return (
    <Space direction="vertical" size={16} style={{ width: '100%' }}>
      <DeliveryDetailSection title="基础信息">
        <Descriptions column={2} size="small">
          <Descriptions.Item label="姓名">{detailCandidate.candidateName}</Descriptions.Item>
          <Descriptions.Item label="手机号">{detailCandidate.mobile}</Descriptions.Item>
          <Descriptions.Item label="所在城市">{detailCandidate.city}</Descriptions.Item>
          <Descriptions.Item label="认证状态">{detailCandidate.certificationStatus}</Descriptions.Item>
          <Descriptions.Item label="残障信息">{detailCandidate.disabilityInfo}</Descriptions.Item>
          <Descriptions.Item label="联系方式说明" span={2}>{detailCandidate.detailContactNote}</Descriptions.Item>
        </Descriptions>
      </DeliveryDetailSection>

      <DeliveryDetailSection title="求职期望">
        <Descriptions column={2} size="small">
          <Descriptions.Item label="意向职位">{detailCandidate.expectedPosition}</Descriptions.Item>
          <Descriptions.Item label="意向城市">{detailCandidate.expectedCity}</Descriptions.Item>
          <Descriptions.Item label="期望薪资">{detailCandidate.expectedSalary}</Descriptions.Item>
          <Descriptions.Item label="技能标签">{detailCandidate.skills.join('、') || '暂无'}</Descriptions.Item>
        </Descriptions>
      </DeliveryDetailSection>

      <DeliveryDetailSection title="教育经历">
        <Descriptions column={1} size="small">
          <Descriptions.Item label="教育经历">{detailCandidate.educationSummary}</Descriptions.Item>
        </Descriptions>
      </DeliveryDetailSection>

      <DeliveryDetailSection title="工作经历">
        <Descriptions column={1} size="small">
          <Descriptions.Item label="工作经历">{detailCandidate.workSummary}</Descriptions.Item>
        </Descriptions>
      </DeliveryDetailSection>

      <DeliveryDetailSection title="无障碍 / 残障信息">
        <Descriptions column={1} size="small">
          <Descriptions.Item label="无障碍适配">{detailCandidate.accessibilityTags.join('、') || '暂无'}</Descriptions.Item>
          <Descriptions.Item label="残障信息">{detailCandidate.disabilityInfo}</Descriptions.Item>
        </Descriptions>
      </DeliveryDetailSection>

      <DeliveryDetailSection title="附件简历">
        <Space direction="vertical" size={12} style={{ width: '100%' }}>
          <Space>
            <FileDoneOutlined />
            <Typography.Text>{detailCandidate.attachmentResumeName ?? '暂无附件简历'}</Typography.Text>
          </Space>
          <Button
            disabled={!detailCandidate.attachmentResumeUrl}
            href={detailCandidate.attachmentResumeUrl}
            target="_blank"
            rel="noreferrer"
            icon={<EyeOutlined />}
          >
            {detailCandidate.attachmentResumeUrl ? '下载附件简历' : '等待 API 下载地址'}
          </Button>
        </Space>
      </DeliveryDetailSection>
    </Space>
  );
}
