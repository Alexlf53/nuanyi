import { EditOutlined } from '@ant-design/icons';
import { getCompanyAuthStatusMeta } from '@nuanyi/shared-kernel';
import { Alert, Button, Card, Flex, Result, Space, Steps, Tag } from 'antd';
import { useState } from 'react';

import {
  getCompanyOnboardingStepItems,
  getCompanyOnboardingReviewingHint,
  getCompanyOnboardingSubmitSuccessSubtitle,
  type CompanyOnboardingAuditFlags,
} from './company-onboarding-audit-flags';
import {
  toAntdAlertType,
  toAntdTagColor,
} from './company-onboarding-helpers';
import type {
  CompanyOnboardingReview,
  CompanyOnboardingUiMode,
} from './company-onboarding-model';

export function CompanyOnboardingSteps({
  mode,
  review,
  licenseUploaded,
  showStatusTag = true,
  auditFlags,
  canEdit,
  onApprovedEdit,
}: {
  mode: CompanyOnboardingUiMode;
  review: CompanyOnboardingReview;
  licenseUploaded: boolean;
  showStatusTag?: boolean;
  auditFlags: CompanyOnboardingAuditFlags;
  canEdit: boolean;
  onApprovedEdit: () => void;
}) {
  const stepItems = getCompanyOnboardingStepItems(auditFlags);

  return (
    <Space orientation="vertical" size={16} style={{ width: '100%' }}>
      <Card>
        <Flex className="enterprise-steps-bar" align="center" justify="space-between" gap={16} wrap>
          <Steps
            size="small"
            current={mode === 'success' || mode === 'reviewing' || mode === 'approved' ? stepItems.length - 1 : licenseUploaded ? 1 : 0}
            items={stepItems}
          />
          {showStatusTag || mode === 'reviewing' || mode === 'approved' ? (
            <Space align="center" wrap className="enterprise-steps-actions">
              {showStatusTag ? <CompanyAuthStatusTag mode={mode} review={review} /> : null}
              {mode === 'approved' && canEdit ? (
                <Button type="primary" icon={<EditOutlined />} onClick={onApprovedEdit}>
                  编辑资料
                </Button>
              ) : null}
            </Space>
          ) : null}
        </Flex>
      </Card>
      {mode === 'rejected' ? (
        <Alert
          className="enterprise-auth-rejected-highlight"
          type="error"
          showIcon
          title={`当前状态：${getCompanyAuthReadableTitle(mode, getCompanyAuthStatusMeta(review.status).label)}`}
          description={`驳回原因：${review.rejectReason || '平台暂未提供具体原因'}`}
        />
      ) : null}
    </Space>
  );
}

function CompanyAuthStatusTag({
  mode,
  review,
}: {
  mode: CompanyOnboardingUiMode;
  review: CompanyOnboardingReview;
}) {
  const tagClassName = 'enterprise-auth-status-ribbon';

  if (mode === 'not_submitted' || mode === 'editing') {
    return (
      <Tag className={tagClassName} color="default">
        未认证 / 待提交资料
      </Tag>
    );
  }

  const meta = getCompanyAuthStatusMeta(review.status);
  const label = getCompanyAuthReadableTitle(mode, meta.label);

  return (
    <Tag className={tagClassName} color={toAntdTagColor(meta.tone)}>
      {label}
    </Tag>
  );
}

export function CompanyAuthResultAlert({
  mode,
  review,
}: {
  mode: CompanyOnboardingUiMode;
  review: CompanyOnboardingReview;
}) {
  if (mode === 'rejected') {
    return null;
  }

  if (mode === 'not_submitted' || mode === 'editing') {
    return (
      <Alert
        type="info"
        showIcon
        title="未认证 / 待提交资料"
        description="请先上传营业执照完成识别，再补充公司资料并在页面底部统一提交审核。"
      />
    );
  }

  const meta = getCompanyAuthStatusMeta(review.status);
  const description = (
    <CompanyAuthResultDescription
      mode={mode}
      submittedAt={review.submittedAt}
      reviewedAt={review.reviewedAt}
      rejectReason={review.rejectReason}
    />
  );

  return (
    <Alert
      type={toAntdAlertType(meta.tone)}
      showIcon
      title={getCompanyAuthReadableTitle(mode, meta.label)}
      description={description}
    />
  );
}

function CompanyAuthResultDescription({
  mode,
  submittedAt,
  reviewedAt,
  rejectReason,
}: {
  mode: CompanyOnboardingUiMode;
  submittedAt?: string;
  reviewedAt?: string;
  rejectReason?: string;
}) {
  const [expanded, setExpanded] = useState(false);
  const hasRejectReason = Boolean(rejectReason);
  const shouldFold = hasRejectReason && rejectReason!.length > 100;
  const visibleRejectReason = shouldFold && !expanded ? `${rejectReason!.slice(0, 100)}...` : rejectReason;

  if (!submittedAt && !reviewedAt && !hasRejectReason) {
    return <>资料尚未提交。</>;
  }

  return (
    <Space className="enterprise-auth-result-description" direction="vertical" size={4}>
      {mode === 'reviewing' ? <span>{getCompanyOnboardingReviewingHint()}</span> : null}
      {submittedAt ? <span>提交时间：{submittedAt}</span> : null}
      {reviewedAt ? <span>审核时间：{reviewedAt}</span> : null}
      {hasRejectReason ? (
        <span className="enterprise-auth-reject-reason">
          驳回原因：{visibleRejectReason}
          {shouldFold ? (
            <Button type="link" size="small" onClick={() => setExpanded((value) => !value)}>
              {expanded ? '收起' : '展开'}
            </Button>
          ) : null}
        </span>
      ) : null}
    </Space>
  );
}

function getCompanyAuthReadableTitle(mode: CompanyOnboardingUiMode, statusLabel: string) {
  if (mode === 'reviewing') {
    return `待平台审核 / ${statusLabel}`;
  }

  if (mode === 'rejected') {
    return `认证未通过 / ${statusLabel}`;
  }

  return `公司认证已通过 / ${statusLabel}`;
}

export function SubmitSuccessResult({
  auditFlags,
  confirming,
  onConfirm,
}: {
  auditFlags: CompanyOnboardingAuditFlags;
  confirming: boolean;
  onConfirm: () => void;
}) {
  return (
    <Card>
      <Result
        status="success"
        title="提交成功"
        subTitle={`${getCompanyOnboardingSubmitSuccessSubtitle(auditFlags)} 确认后可返回查看当前认证状态。`}
        extra={[
          <Button key="confirm" type="primary" size="large" loading={confirming} onClick={onConfirm}>
            确定
          </Button>,
        ]}
      />
    </Card>
  );
}
