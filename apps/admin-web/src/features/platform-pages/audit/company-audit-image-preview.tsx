'use client';

import { Image, Typography } from 'antd';

const { Text } = Typography;

type CompanyAuditImagePreviewProps = {
  alt: string;
  src?: string;
  width: number;
};

export function CompanyAuditImagePreview({ alt, src, width }: CompanyAuditImagePreviewProps) {
  if (!src) {
    return <Text type="secondary">未上传</Text>;
  }

  return <Image alt={alt} preview src={src} width={width} />;
}
