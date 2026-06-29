import {
  DeleteOutlined,
  EyeOutlined,
  InboxOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import { Button, Card, Flex, Space, Typography } from 'antd';

import type { CompanyOnboardingFormValues } from './company-onboarding-model';

export function AssetInfoCard({
  values,
  licenseUploaded,
}: {
  values: CompanyOnboardingFormValues;
  licenseUploaded: boolean;
}) {
  return (
    <Card title="证照信息/材料信息">
      <Space orientation="vertical" size={16} style={{ width: '100%' }}>
        <UploadFilePanel
          uploaded={licenseUploaded}
          fileName={licenseUploaded ? values.licenseName ?? '营业执照-暖益科技有限公司.pdf' : undefined}
          emptyTitle="尚未上传营业执照"
          emptyDescription="请在本页证照信息中上传营业执照后再提交审核。"
          uploadText="上传营业执照"
          fileTypeText="营业执照"
          readOnly
        />
      </Space>
    </Card>
  );
}

function UploadFilePanel({
  uploaded,
  fileName,
  emptyTitle,
  emptyDescription,
  uploadText,
  fileTypeText,
  readOnly = false,
  onUpload,
  onRemove,
}: {
  uploaded: boolean;
  fileName?: string;
  emptyTitle: string;
  emptyDescription: string;
  uploadText: string;
  fileTypeText: string;
  readOnly?: boolean;
  onUpload?: () => void;
  onRemove?: () => void;
}) {
  if (!uploaded) {
    return (
      <div className="enterprise-upload-panel">
        <Space className="enterprise-upload-empty" orientation="vertical" size={12}>
          <Typography.Text strong>{emptyTitle}</Typography.Text>
          {readOnly ? null : (
            <Button type="primary" size="large" icon={<UploadOutlined />} onClick={onUpload}>
              {uploadText}
            </Button>
          )}
          <Typography.Text type="secondary" className="enterprise-upload-helper">
            {emptyDescription}
          </Typography.Text>
        </Space>
      </div>
    );
  }

  return (
    <div className="enterprise-upload-panel enterprise-upload-panel-ready">
      <Flex justify="space-between" align="center" gap={16} wrap>
        <Space>
          <InboxOutlined style={{ fontSize: 24, color: '#1677ff' }} />
          <Space orientation="vertical" size={0}>
            <Typography.Text strong>{fileName}</Typography.Text>
            <Typography.Text type="secondary">{fileTypeText}</Typography.Text>
          </Space>
        </Space>
        <Space wrap>
          <Button icon={<EyeOutlined />}>预览</Button>
          {readOnly ? null : (
            <Button danger icon={<DeleteOutlined />} onClick={onRemove}>
              删除
            </Button>
          )}
        </Space>
      </Flex>
    </div>
  );
}
