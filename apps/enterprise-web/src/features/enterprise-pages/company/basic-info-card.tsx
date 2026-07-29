import {
  DeleteOutlined,
  EditOutlined,
  InboxOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import { Button, Card, Col, Flex, Form, Input, Row, Select, Space, Typography } from 'antd';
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
import { ReadOnlyInfoGrid, ReadOnlyUploadFile } from './readonly-profile-cards';
import { CompanyLogoAvatar } from '../../enterprise-shell/company-logo-avatar';

export function CompanyInfoCard({
  values,
  readOnly,
  logoUploaded,
  onEdit,
  onLogoUpload,
  onLogoRemove,
}: {
  values: CompanyOnboardingFormValues;
  readOnly: boolean;
  logoUploaded: boolean;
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
            {
              label: '公司 Logo',
              value: (
                <Space className="enterprise-company-logo-readonly" size={12} align="center">
                  {values.logoUploaded && values.logoFileRef?.fileUrl ? (
                    <CompanyLogoAvatar
                      companyName={values.companyName}
                      shortName={values.shortName}
                      src={values.logoFileRef.fileUrl}
                      size={48}
                    />
                  ) : null}
                  <ReadOnlyUploadFile
                    uploaded={values.logoUploaded}
                    fileName={values.logoFileName}
                    fileTypeText="公司 Logo"
                  />
                </Space>
              ),
              span: 24,
            },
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
              fileName={logoUploaded ? values.logoFileName : undefined}
              companyName={values.companyName}
              shortName={values.shortName}
              logoUrl={values.logoFileRef?.fileUrl}
              onUpload={onLogoUpload}
              onRemove={onLogoRemove}
            />
          </Form.Item>
        </Col>
        <Col xs={24} lg={12}>
          <Form.Item
            label="公司全称"
            name="companyName"
            help="由营业执照 OCR 自动填入，可重新上传营业执照更新"
            rules={[{ required: true, message: '请先上传营业执照识别公司全称' }]}
          >
            <Input disabled={!values.licenseUploaded} placeholder="上传营业执照后自动填入，可人工修改" />
          </Form.Item>
        </Col>
        <Col xs={24} lg={12}>
          <Form.Item
            label="统一社会信用代码"
            name="creditCode"
            help="由营业执照 OCR 自动填入，可重新上传营业执照更新"
            rules={[
              { required: true, message: '请先上传营业执照识别统一社会信用代码' },
              { pattern: creditCodePattern, message: '统一社会信用代码需为18位英文或数字' },
            ]}
          >
            <Input
              disabled={!values.licenseUploaded}
              maxLength={18}
              placeholder="上传营业执照后自动填入，可人工修改"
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
            help="由营业执照 OCR 自动填入，可重新上传营业执照更新"
            rules={[{ required: true, message: '请先上传营业执照识别注册地址' }]}
          >
            <Input disabled={!values.licenseUploaded} maxLength={30} placeholder="上传营业执照后自动填入，可人工修改" />
          </Form.Item>
        </Col>
      </Row>
    </Card>
  );
}

function LogoUploadControl({
  uploaded,
  fileName,
  companyName,
  shortName,
  logoUrl,
  onUpload,
  onRemove,
}: {
  uploaded: boolean;
  fileName?: string;
  companyName?: string;
  shortName?: string;
  logoUrl?: string;
  onUpload: (file?: File) => void;
  onRemove: () => void;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  return (
    <div className="enterprise-logo-upload-control">
      <input
        ref={fileInputRef}
        type="file"
        accept=".jpg,.jpeg,.png"
        hidden
        style={{ display: 'none' }}
        onChange={(event) => {
          onUpload(event.target.files?.[0]);
          event.currentTarget.value = '';
        }}
      />
      <Flex className="enterprise-logo-upload-header" justify="space-between" align="center" gap={16}>
        <Typography.Text>公司 Logo</Typography.Text>
        <Button className="enterprise-upload-action-button" type="primary" icon={<UploadOutlined />} onClick={() => fileInputRef.current?.click()}>
          上传图片
        </Button>
      </Flex>
      {uploaded ? (
        <Flex className="enterprise-logo-upload-file-row" align="center" gap={12}>
          {logoUrl ? <CompanyLogoAvatar companyName={companyName} shortName={shortName} src={logoUrl} size={48} /> : null}
          <Space className="enterprise-logo-upload-action" size={8} wrap>
          <Space className="enterprise-logo-upload-file" size={8}>
            <InboxOutlined style={{ color: '#1677ff' }} />
            <Typography.Text strong>{fileName}</Typography.Text>
            <Button size="small" danger icon={<DeleteOutlined />} onClick={onRemove}>
              删除
            </Button>
          </Space>
          </Space>
        </Flex>
      ) : null}
    </div>
  );
}
