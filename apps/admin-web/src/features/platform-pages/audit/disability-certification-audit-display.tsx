'use client';

import { AdminStatusBadge } from '../shared/admin-status-badge';
import type { ReviewDetailSection } from '../shared/review-detail-display';
import type { ReviewLogDrawerDetail } from '../shared/review-log-drawer';
import {
  disabilityCertificationStatusMetaMap,
  type DisabilityCertificationAuditDetail,
  type DisabilityCertificationAuditStatus,
} from './disability-certification-audit-api';
import { DisabilityCertificationMaterialImagePreview } from './disability-certification-material-image-preview';

export function renderDisabilityCertificationAuditStatus(status: DisabilityCertificationAuditStatus) {
  return <AdminStatusBadge {...disabilityCertificationStatusMetaMap[status]} />;
}

export function buildDisabilityCertificationLogDetail(
  detail: DisabilityCertificationAuditDetail,
): ReviewLogDrawerDetail {
  return {
    profileFields: [
      { key: 'applicantName', label: '姓名', value: detail.applicantName },
      { key: 'maskedMobile', label: '手机号', value: detail.maskedMobile },
      { key: 'maskedCertificateNumber', label: '证件号', value: detail.maskedCertificateNumber, wide: true },
    ],
    logs: [],
    pagination: {
      page: 1,
      pageSize: 10,
      total: 0,
    },
  };
}

export function buildDisabilityCertificationDetailSections(
  detail: DisabilityCertificationAuditDetail,
): ReviewDetailSection[] {
  return [
    {
      title: '认证人信息',
      fields: [
        { key: 'applicantName', label: '姓名', value: detail.applicantName },
        { key: 'maskedMobile', label: '手机号', value: detail.maskedMobile },
      ],
    },
    {
      title: '证件信息',
      fields: [
        { key: 'disabilityCategory', label: '残疾类别', value: detail.disabilityCategory },
        { key: 'disabilityLevel', label: '残疾等级', value: detail.disabilityLevel },
        { key: 'certificateIssuedAt', label: '签发日期', value: detail.certificateIssuedAt },
        { key: 'certificateValidUntil', label: '证件有效期', value: detail.certificateValidUntil },
      ],
    },
    {
      title: '证明材料',
      fields: [
        {
          key: 'materialFileName',
          label: '残障认证材料',
          span: 2,
          value: (
            <DisabilityCertificationMaterialImagePreview
              alt="残障认证材料"
              materialId={detail.materialId}
            />
          ),
        },
        {
          key: 'identityProofFileName',
          label: '身份材料',
          span: 2,
          value: (
            <DisabilityCertificationMaterialImagePreview
              alt="身份材料"
              materialId={detail.identityProofMaterialId}
            />
          ),
        },
      ],
    },
  ];
}
