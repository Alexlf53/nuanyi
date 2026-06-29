'use client';

import { ArrowLeftOutlined } from '@ant-design/icons';
import { Alert, Button, Card, Form, Input, Modal, Popconfirm, Space, Spin, Tag, Typography, message } from 'antd';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { AdminPageShell } from '../shared/admin-page-shell';
import {
  canApproveCompany,
  canRejectCompany,
  companyOnboardingDetailSections,
  getCompanyOnboardingStatusColor,
  getCompanyOnboardingStatusLabel,
} from './audit.model';
import type { CompanyOnboardingDetailField, CompanyOnboardingReviewRow } from './audit.model';
import { CompanyOnboardingApiError, companyOnboardingApi } from './company-onboarding-api';

const { Link: TextLink, Text } = Typography;

type RejectFormValues = {
  reason: string;
};

function renderDetailValue(
  company: CompanyOnboardingReviewRow,
  field: CompanyOnboardingDetailField,
) {
  const value = company[field.key];

  if (field.type === 'optional' && !value) {
    return '无';
  }

  if (field.type === 'tags' && Array.isArray(value)) {
    return (
      <Space size={[6, 6]} wrap>
        {value.map((tag) => (
          <Tag key={tag}>{tag}</Tag>
        ))}
      </Space>
    );
  }

  if (field.type === 'logo') {
    return (
      <Space orientation="vertical" size={2}>
        <Text strong>{String(value)}</Text>
        {company.logoUrl ? (
          <TextLink href={company.logoUrl} target="_blank">
            查看企业 Logo 文件
          </TextLink>
        ) : null}
      </Space>
    );
  }

  if (field.type === 'file') {
    return (
      <Space orientation="vertical" size={2}>
        <Text strong>{String(value)}</Text>
        {company.businessLicenseFileUrl ? (
          <TextLink href={company.businessLicenseFileUrl} target="_blank">
            查看营业执照文件
          </TextLink>
        ) : null}
      </Space>
    );
  }

  if (field.type === 'status') {
    return (
      <Tag color={getCompanyOnboardingStatusColor(company.status)}>
        {getCompanyOnboardingStatusLabel(company.status)}
      </Tag>
    );
  }

  return String(value ?? '无');
}

function getDetailFieldSpan(field: CompanyOnboardingDetailField) {
  if (field.type === 'logo' || field.type === 'file' || field.type === 'optional') {
    return 2;
  }

  return field.span ?? 1;
}

function getDetailErrorMessage(error: unknown) {
  if (error instanceof CompanyOnboardingApiError) {
    if (error.status === 404) {
      return '该审核任务已不存在，请返回列表重新拉取';
    }
    return `企业入驻审核详情加载失败：${error.message}`;
  }

  return '企业入驻审核详情加载失败，请稍后重试';
}

function getReviewErrorMessage(error: unknown) {
  if (error instanceof CompanyOnboardingApiError) {
    if (error.status === 400) {
      return `审核提交失败：${error.message}`;
    }
    if (error.status === 404) {
      return '审核任务不存在或已被删除，请返回列表重新拉取';
    }
    if (error.status === 409) {
      return '当前审核任务状态已变化，请返回列表后查看可用操作';
    }
    return error.message;
  }

  return '审核提交失败，请稍后重试';
}

function isReviewConflict(error: unknown) {
  return error instanceof CompanyOnboardingApiError && error.status === 409;
}

export function CompanyDetailPage() {
  const params = useParams<{ auditTaskId: string }>();
  const router = useRouter();
  const auditTaskId = decodeURIComponent(params.auditTaskId);
  const [company, setCompany] = useState<CompanyOnboardingReviewRow | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isRejectOpen, setIsRejectOpen] = useState(false);
  const [rejectForm] = Form.useForm<RejectFormValues>();
  const [messageApi, contextHolder] = message.useMessage();

  const loadDetail = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const detail = await companyOnboardingApi.detail(auditTaskId);
      setCompany(detail);
    } catch (error) {
      setCompany(null);
      setErrorMessage(getDetailErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }, [auditTaskId]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadDetail();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadDetail]);

  const handleApprove = async () => {
    if (!company) {
      return;
    }

    setIsSubmitting(true);
    try {
      await companyOnboardingApi.approve({ reviewId: company.key });
      messageApi.success(`${company.companyShortName} 已通过`);
      router.push('/audit/company-onboarding');
    } catch (error) {
      messageApi.error(getReviewErrorMessage(error));
      if (isReviewConflict(error)) {
        router.push('/audit/company-onboarding');
        return;
      }
      await loadDetail();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleReject = () => {
    rejectForm
      .validateFields()
      .then(async (values) => {
        if (!company) {
          return;
        }

        setIsSubmitting(true);
        try {
          await companyOnboardingApi.reject({ reviewId: company.key, reason: values.reason });
          messageApi.warning(`${company.companyShortName} 已驳回`);
          setIsRejectOpen(false);
          rejectForm.resetFields();
          router.push('/audit/company-onboarding');
        } catch (error) {
          messageApi.error(getReviewErrorMessage(error));
          if (isReviewConflict(error)) {
            router.push('/audit/company-onboarding');
            return;
          }
          await loadDetail();
        } finally {
          setIsSubmitting(false);
        }
      })
      .catch(() => {
        // 表单校验错误由 AntD 展示。
      });
  };

  return (
    <AdminPageShell>
      {contextHolder}
      <Space direction="vertical" size={16} className="admin-detail-page">
        <Space className="admin-detail-page-header" align="center">
          <Link href="/audit/company-onboarding">
            <Button icon={<ArrowLeftOutlined />}>返回列表</Button>
          </Link>
          {company ? (
            <Tag color={getCompanyOnboardingStatusColor(company.status)}>
              {getCompanyOnboardingStatusLabel(company.status)}
            </Tag>
          ) : null}
        </Space>

        {isLoading ? (
          <Card>
            <div className="admin-drawer-loading">
              <Spin />
            </div>
          </Card>
        ) : errorMessage ? (
          <Alert
            showIcon
            type="error"
            title="企业入驻审核详情加载失败"
            description={errorMessage}
            action={<Button onClick={loadDetail}>重新拉取</Button>}
          />
        ) : company ? (
          <Space direction="vertical" size={18} className="admin-detail-stack">
            {companyOnboardingDetailSections.map((section) => (
              <Card key={section.title} title={section.title}>
                <div className="admin-detail-field-grid">
                  {section.fields.map((field) => (
                    <div
                      className={getDetailFieldSpan(field) === 2 ? 'admin-detail-field admin-detail-field-wide' : 'admin-detail-field'}
                      key={field.key}
                    >
                      <Text type="secondary" className="admin-detail-field-label">
                        {field.label}
                      </Text>
                      <div className="admin-detail-field-value">
                        {renderDetailValue(company, field)}
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            ))}
          </Space>
        ) : null}
      </Space>

      {company ? (
        <div className="admin-detail-sticky-actions">
          <Space size={12}>
            <Popconfirm
              title="确认通过企业入驻审核？"
              okText="通过"
              cancelText="取消"
              onConfirm={handleApprove}
            >
              <Button
                type="primary"
                loading={isSubmitting}
                disabled={!canApproveCompany(company.status)}
              >
                通过
              </Button>
            </Popconfirm>
            <Button
              danger
              disabled={!canRejectCompany(company.status)}
              onClick={() => {
                rejectForm.resetFields();
                setIsRejectOpen(true);
              }}
            >
              驳回
            </Button>
          </Space>
        </div>
      ) : null}

      <Modal
        title="驳回企业入驻审核"
        open={isRejectOpen}
        okText="提交驳回"
        cancelText="取消"
        confirmLoading={isSubmitting}
        onCancel={() => setIsRejectOpen(false)}
        onOk={handleReject}
      >
        <Form form={rejectForm} layout="vertical" className="admin-reject-form">
          <Form.Item
            label="驳回原因"
            name="reason"
            rules={[
              { required: true, message: '请填写驳回原因' },
              { max: 100, message: '驳回原因不能超过 100 字' },
            ]}
          >
            <Input.TextArea
              rows={4}
              maxLength={100}
              showCount
              placeholder="请说明企业资料需要补充或修正的原因，100 字以内"
            />
          </Form.Item>
        </Form>
      </Modal>
    </AdminPageShell>
  );
}
