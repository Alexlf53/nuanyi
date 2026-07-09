'use client';

import { AdminStatusBadge } from '../shared/admin-status-badge';
import { AdminSafeMaterialPreview } from '../shared/admin-safe-material-preview';
import { ReviewDetailText, type ReviewDetailSection } from '../shared/review-detail-display';
import type { ReviewLogDrawerDetail } from '../shared/review-log-drawer';
import {
  disabilityCertificationStatusMetaMap,
  type DisabilityCertificationAuditDetail,
  type DisabilityCertificationAuditStatus,
} from './disability-certification-audit-api';

export const DISABILITY_CERTIFICATION_MATERIAL_PENDING_COPY =
  '材料摘要已同步，安全预览待接入。' as const;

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
      title: '审核信息',
      fields: [
        { key: 'submittedChannel', label: '提交来源', value: detail.submittedChannel },
        {
          key: 'reviewRemark',
          label: '审核备注',
          value: <ReviewDetailText preserveLineBreaks>{detail.reviewRemark}</ReviewDetailText>,
          span: 2,
        },
      ],
    },
    {
      title: '认证人信息',
      fields: [
        { key: 'applicantName', label: '姓名', value: detail.applicantName },
        { key: 'maskedMobile', label: '手机号', value: detail.maskedMobile },
        { key: 'maskedCertificateNumber', label: '证件号', value: detail.maskedCertificateNumber, span: 2 },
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
          label: '残疾人证明材料',
          span: 2,
          value: (
            <AdminSafeMaterialPreview
              material={{
                materialId: detail.materialId,
                fileName: detail.materialFileName,
                mimeType: detail.materialMimeType,
                fileSizeText: detail.materialFileSizeText,
                uploadedAt: detail.materialUploadedAt,
                accessStatus: detail.materialAccessStatus,
              }}
            />
          ),
        },
        {
          key: 'identityProofFileName',
          label: '身份材料',
          span: 2,
          value: (
            <AdminSafeMaterialPreview
              material={{
                materialId: detail.identityProofMaterialId,
                fileName: detail.identityProofFileName,
                mimeType: detail.identityProofMimeType,
                fileSizeText: detail.identityProofFileSizeText,
                uploadedAt: detail.identityProofUploadedAt,
                accessStatus: detail.identityProofAccessStatus,
              }}
            />
          ),
        },
      ],
    },
    {
      title: '提交与材料说明',
      fields: [
        { key: 'submittedAt', label: '提交时间', value: detail.submittedAt },
        {
          key: 'certificationNote',
          label: '材料说明',
          value: <ReviewDetailText preserveLineBreaks>{detail.certificationNote}</ReviewDetailText>,
          span: 2,
        },
      ],
    },
  ];
}
