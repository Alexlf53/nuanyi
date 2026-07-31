import {
  DeleteOutlined,
  EditOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import { Button, Card, Col, Flex, Form, Image, Input, Row, Select, Typography } from 'antd';
import { useRef } from 'react';

import {
  companySizeOptions,
} from '@nuanyi/shared-kernel';

import {
  companyIndustryOptions,
  companyNatureOptions,
  creditCodePattern,
} from './company-onboarding-constants';
import type {
  CompanyOnboardingFormValues,
} from './company-onboarding-model';
import { ReadOnlyInfoGrid } from './readonly-profile-cards';
import { useCompanyMaterialPreview } from './use-company-material-preview';
import { companyCertificationImageAccept, companyCertificationImageUploadHint } from './company-file-client';

export function CompanyInfoCard({
  values,
  readOnly,
  logoUploaded,
  logoPreviewUrl,
  onEdit,
  onLogoUpload,
  onLogoRemove,
}: {
  values: CompanyOnboardingFormValues;
  readOnly: boolean;
  logoUploaded: boolean;
  logoPreviewUrl?: string;
  onEdit?: () => void;
  onLogoUpload: (file?: File) => void;
  onLogoRemove: () => void;
}) {
  if (readOnly) {
    return (
      <Card
        title="基本信息"
        extra={onEdit ? (
          <Button type="primary" icon={<EditOutlined />} onClick={onEdit}>
            编辑资料
          </Button>
        ) : undefined}
      >
        <ReadOnlyInfoGrid
          items={[
            { label: '公司全称', value: values.companyName },
            { label: '公司简称', value: values.shortName },
            { label: '法定代表人姓名', value: values.legalPersonName },
            { label: '统一社会信用代码', value: values.creditCode, labelWide: true },
            { label: '行业', value: values.industry },
            { label: '公司性质', value: values.companyType },
            { label: '公司规模', value: values.companySize },
            { label: '注册地址', value: values.registeredAddress },
          ]}
        />
      </Card>
    );
  }

  return (
    <Card title="基本信息">
      <Row gutter={[16, 0]}>
        <Col xs={24}>
          <Form.Item label={null} className="enterprise-logo-upload-form-item">
            <LogoUploadControl
              uploaded={logoUploaded}
              logoUrl={values.logoFileRef?.fileUrl}
              previewUrl={logoPreviewUrl}
              onUpload={onLogoUpload}
              onRemove={onLogoRemove}
            />
          </Form.Item>
        </Col>
        <Col xs={24} lg={12}>
          <Form.Item
            label="公司全称"
            name="companyName"
            rules={[{ required: true, message: '请输入公司全称' }]}
          >
            <Input placeholder="请输入公司全称" />
          </Form.Item>
        </Col>
        <Col xs={24} lg={12}>
          <Form.Item
            label="统一社会信用代码"
            name="creditCode"
            rules={[
              { required: true, message: '请输入统一社会信用代码' },
              { pattern: creditCodePattern, message: '统一社会信用代码需为18位英文或数字' },
            ]}
          >
            <Input
              maxLength={18}
              placeholder="请输入统一社会信用代码"
            />
          </Form.Item>
        </Col>
        <Col xs={24} lg={12}>
          <Form.Item label="公司简称" name="shortName">
            <Input placeholder="请输入公司简称" />
          </Form.Item>
        </Col>
        <Col xs={24} lg={12}>
          <Form.Item
            label="法定代表人姓名"
            name="legalPersonName"
            rules={[
              { required: true, message: '请输入法定代表人姓名' },
              { max: 15, message: '法定代表人姓名不能超过15个字符' },
            ]}
          >
            <Input maxLength={15} placeholder="请输入法定代表人姓名" />
          </Form.Item>
        </Col>
        <Col xs={24} lg={12}>
          <Form.Item label="行业" name="industry" rules={[{ required: true, message: '请选择行业' }]}>
            <Select
              placeholder="请选择行业"
              options={[...companyIndustryOptions]}
            />
          </Form.Item>
        </Col>
        <Col xs={24} lg={12}>
          <Form.Item label="公司性质" name="companyType" rules={[{ required: true, message: '请选择公司性质' }]}>
            <Select
              placeholder="请选择公司性质"
              options={[...companyNatureOptions]}
            />
          </Form.Item>
        </Col>
        <Col xs={24} lg={12}>
          <Form.Item label="公司规模" name="companySize" rules={[{ required: true, message: '请选择公司规模' }]}>
            <Select
              placeholder="请选择公司规模"
              options={companySizeOptions.map((value) => ({ label: value, value }))}
            />
          </Form.Item>
        </Col>
        <Col xs={24} lg={12}>
          <Form.Item
            label="注册地址"
            name="registeredAddress"
            rules={[{ required: true, message: '请输入注册地址' }]}
          >
            <Input maxLength={30} placeholder="请输入注册地址" />
          </Form.Item>
        </Col>
      </Row>
    </Card>
  );
}

function LogoUploadControl({
  uploaded,
  logoUrl,
  previewUrl,
  onUpload,
  onRemove,
}: {
  uploaded: boolean;
  logoUrl?: string;
  previewUrl?: string;
  onUpload: (file?: File) => void;
  onRemove: () => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const resolvedPreviewUrl = useCompanyMaterialPreview(previewUrl ?? logoUrl);

  return (
    <div className="enterprise-logo-upload-control">
      <input
        ref={fileInputRef}
        type="file"
        accept={companyCertificationImageAccept}
        hidden
        style={{ display: 'none' }}
        onChange={(event) => {
          onUpload(event.target.files?.[0]);
          event.currentTarget.value = '';
        }}
      />
      <Flex className="enterprise-logo-upload-header" justify="space-between" align="center" gap={16}>
        <Typography.Text>公司 Logo</Typography.Text>
        {uploaded ? (
          <Button danger icon={<DeleteOutlined />} onClick={onRemove}>删除</Button>
        ) : (
          <Button className="enterprise-upload-action-button" type="primary" icon={<UploadOutlined />} onClick={() => fileInputRef.current?.click()}>
            上传图片
          </Button>
        )}
      </Flex>
      <Typography.Text type="secondary">{companyCertificationImageUploadHint}</Typography.Text>
      {uploaded && resolvedPreviewUrl ? (
        <Image
          className="enterprise-material-thumbnail"
          preview
          src={resolvedPreviewUrl}
          alt="公司材料图片"
          style={{ width: 56, height: 40, objectFit: 'cover' }}
        />
      ) : null}
    </div>
  );
}
