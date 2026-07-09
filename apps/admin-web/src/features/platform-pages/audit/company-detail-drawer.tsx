'use client';

import { Descriptions, Drawer, Space, Spin, Tag, Typography } from 'antd';
import { AuditReviewFooter } from '../shared/audit-review-footer';
import { AdminSafeMaterialPreview } from '../shared/admin-safe-material-preview';
import { AdminStatusBadge } from '../shared/admin-status-badge';
import {
  canApproveCompany,
  canRejectCompany,
  companyOnboardingDetailSections,
  getCompanyOnboardingStatusMeta,
} from './audit.model';
import type { CompanyOnboardingDetailField, CompanyOnboardingReviewRow } from './audit.model';

const { Text } = Typography;

type CompanyDetailDrawerProps = {
  company: CompanyOnboardingReviewRow | null;
  loading?: boolean;
  onClose: () => void;
  onApprove: (company: CompanyOnboardingReviewRow) => void;
  onReject: (companyKey: string) => void;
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
      <AdminSafeMaterialPreview
        material={{
          materialId: company.logoMaterialId,
          fileName: String(value),
          accessStatus: company.logoMaterialId ? 'available' : 'pending_api',
        }}
      />
    );
  }

  if (field.type === 'file') {
    return (
      <AdminSafeMaterialPreview
        material={{
          materialId: company.businessLicenseMaterialId,
          fileName: String(value),
          accessStatus: company.businessLicenseMaterialId ? 'available' : 'pending_api',
        }}
      />
    );
  }

  if (field.type === 'status') {
    return <AdminStatusBadge {...getCompanyOnboardingStatusMeta(company.status)} variant="tag" />;
  }

  return String(value ?? '无');
}

export function CompanyDetailDrawer({
  company,
  loading,
  onClose,
  onApprove,
  onReject,
}: CompanyDetailDrawerProps) {
  return (
    <Drawer
      title="企业入驻资料"
      open={Boolean(company)}
      rootClassName="admin-company-detail-drawer"
      footer={
        company ? (
          <AuditReviewFooter
            actions={[
              { key: 'close', label: '关闭', onClick: onClose },
              {
                key: 'reject',
                label: '驳回',
                danger: true,
                disabled: !canRejectCompany(company.status),
                onClick: () => onReject(company.key),
              },
              {
                key: 'approve',
                label: '通过',
                type: 'primary',
                disabled: !canApproveCompany(company.status),
                onClick: () => onApprove(company),
              },
            ]}
          />
        ) : null
      }
      extra={
        company ? (
          <AdminStatusBadge {...getCompanyOnboardingStatusMeta(company.status)} variant="tag" />
        ) : null
      }
      onClose={onClose}
    >
      {loading ? (
        <Spin />
      ) : company ? (
        <Space orientation="vertical" size={18} className="admin-detail-stack">
          {companyOnboardingDetailSections.map((section) => (
            <Descriptions
              key={section.title}
              bordered
              column={2}
              size="middle"
              title={section.title}
            >
              {section.fields.map((field) => (
                <Descriptions.Item key={field.key} label={field.label} span={field.span}>
                  {renderDetailValue(company, field)}
                </Descriptions.Item>
              ))}
            </Descriptions>
          ))}
        </Space>
      ) : null}
    </Drawer>
  );
}
