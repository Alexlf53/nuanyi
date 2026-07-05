'use client';

import { Button, Space, Tag, Typography, message } from 'antd';
import { useState } from 'react';
import { ADMIN_SESSION_ACCOUNT_HEADER, buildAdminApiUrl, getAdminSessionAccountId } from './admin-api-client';

const { Text } = Typography;

export type AdminSafeMaterialPreviewMetadata = {
  materialId?: string;
  fileName: string;
  mimeType?: string;
  fileSizeText?: string;
  uploadedAt?: string;
  accessStatus: 'available' | 'pending_api';
};

type AdminSafeMaterialPreviewProps = {
  material: AdminSafeMaterialPreviewMetadata;
};

export const ADMIN_SAFE_MATERIAL_PREVIEW_ACCESS_COPY =
  '材料摘要已同步，安全预览待接入。' as const;

export function buildAdminMaterialAccessHref(materialId: string) {
  return buildAdminApiUrl(`/api/v1/materials/${encodeURIComponent(materialId)}/admin`);
}

export function AdminSafeMaterialPreview({ material }: AdminSafeMaterialPreviewProps) {
  const materialHref = material.materialId ? buildAdminMaterialAccessHref(material.materialId) : undefined;
  const [isOpening, setIsOpening] = useState(false);
  const [messageApi, contextHolder] = message.useMessage();
  const detailItems = [
    material.mimeType ? `类型：${material.mimeType}` : null,
    material.fileSizeText ? `大小：${material.fileSizeText}` : null,
    material.uploadedAt ? `上传时间：${material.uploadedAt}` : null,
  ].filter(Boolean);
  const openMaterial = async () => {
    if (!materialHref) {
      return;
    }

    setIsOpening(true);
    try {
      const response = await fetch(materialHref, {
        headers: {
          [ADMIN_SESSION_ACCOUNT_HEADER]: getAdminSessionAccountId(),
        },
      });

      if (!response.ok) {
        throw new Error('material access failed');
      }

      window.open(response.url, '_blank', 'noopener,noreferrer');
    } catch {
      messageApi.error('材料暂时无法打开，请稍后重试');
    } finally {
      setIsOpening(false);
    }
  };

  return (
    <Space
      direction="vertical"
      size={4}
      className="admin-safe-material-preview"
      data-safe-material-preview="metadata-only"
    >
      {contextHolder}
      <Space size={8} wrap>
        <Text strong>{material.fileName}</Text>
        <Tag>材料元数据</Tag>
        <Tag color={materialHref ? 'green' : 'gold'}>{materialHref ? '安全入口已接入' : '预览待接入'}</Tag>
      </Space>
      {detailItems.length ? (
        <Text type="secondary">{detailItems.join(' / ')}</Text>
      ) : (
        <Text type="secondary">类型、大小、上传时间待同步</Text>
      )}
      <Text type="secondary">
        {materialHref ? '材料摘要已同步，可通过安全入口查看。' : ADMIN_SAFE_MATERIAL_PREVIEW_ACCESS_COPY}
      </Text>
      <Button
        disabled={!materialHref}
        loading={isOpening}
        onClick={() => void openMaterial()}
        size="small"
      >
        {materialHref ? '查看材料' : '安全预览待接入'}
      </Button>
    </Space>
  );
}
