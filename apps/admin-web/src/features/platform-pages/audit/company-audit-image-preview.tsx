'use client';

import { Image, Typography } from 'antd';
import { useEffect, useState } from 'react';
import { buildAdminMaterialAccessHref } from '../shared/admin-safe-material-preview';
import { requestAdminResponse } from '../shared/admin-api-client';

const { Text } = Typography;

type CompanyAuditImagePreviewProps = {
  alt: string;
  materialId?: string;
  width: number;
};

export function CompanyAuditImagePreview({ alt, materialId, width }: CompanyAuditImagePreviewProps) {
  const [previewUrl, setPreviewUrl] = useState<string>();
  const [previewFailed, setPreviewFailed] = useState(false);

  useEffect(() => {
    const normalizedMaterialId = materialId?.trim();
    if (!normalizedMaterialId) {
      setPreviewUrl(undefined);
      setPreviewFailed(false);
      return;
    }

    let disposed = false;
    let objectUrl: string | undefined;
    setPreviewUrl(undefined);
    setPreviewFailed(false);

    void requestAdminResponse(buildAdminMaterialAccessHref(normalizedMaterialId), { requireAdminBearer: true })
      .then(async (response) => {
        if (!response.ok) {
          throw new Error('material preview request failed');
        }

        return response.blob();
      })
      .then((blob) => {
        objectUrl = URL.createObjectURL(blob);
        if (!disposed) {
          setPreviewUrl(objectUrl);
        }
      })
      .catch(() => {
        if (!disposed) {
          setPreviewFailed(true);
        }
      });

    return () => {
      disposed = true;
      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [materialId]);

  if (!materialId) {
    return <Text type="secondary">未上传</Text>;
  }

  if (!previewUrl) {
    return <Text type="secondary">{previewFailed ? '材料加载失败' : '正在加载'}</Text>;
  }

  return <Image alt={alt} preview src={previewUrl} width={width} />;
}
