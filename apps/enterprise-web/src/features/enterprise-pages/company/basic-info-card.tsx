import {
  DeleteOutlined,
  InboxOutlined,
  UploadOutlined,
} from '@ant-design/icons';
import { Button, Card, Col, Flex, Form, Input, Row, Select, Space, Tag, Typography } from 'antd';
import { useRef } from 'react';

import {
  accessibilityOptions,
  companyIndustryOptions,
  companyNatureOptions,
  creditCodePattern,
  formatRegionPath,
} from './company-onboarding-constants';
import { AdministrativeDivisionCascader } from './administrative-division-cascader';
import type {
  CompanyOnboardingFormValues,
} from './company-onboarding-model';
import { ReadOnlyInfoGrid, ReadOnlyUploadFile } from './readonly-profile-cards';
import { CompanyLogoAvatar } from '../../enterprise-shell/company-logo-avatar';

export function CompanyInfoCard({
  values,
  readOnly,
  logoUploaded,
  onLogoUpload,
  onLogoRemove,
}: {
  values: CompanyOnboardingFormValues;
  readOnly: boolean;
  logoUploaded: boolean;
  onLogoUpload: (file?: File) => void;
  onLogoRemove: () => void;
}) {
  if (readOnly) {
    return (
      <Card title="基本信息">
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
            { label: '法人姓名', value: values.legalPersonName },
            { label: '统一社会信用代码', value: values.creditCode, labelWide: true },
            { label: '行业', value: values.industry },
            { label: '公司性质', value: values.companyType },
            { label: '注册地址', value: formatRegionPath(values.registeredRegion) },
            { label: '详细地址', value: values.address },
            {
              label: '无障碍支持标签',
              value: (
                <Space wrap>
                  {(values.accessibilityTags ?? []).map((item) => (
                    <Tag key={item}>{item}</Tag>
                  ))}
                </Space>
              ),
            },
          ]}
        />
      </Card>
    );
  }

  return (
    <Card title="基本信息">
      <Row gutter={[16, 0]}>
        <Col xs={24}>
          <Form.Item label="公司 Logo">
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
          <Form.Item label="公司简称" name="shortName" rules={[{ required: true, message: '请输入公司简称' }]}>
            <Input placeholder="请输入公司简称" />
          </Form.Item>
        </Col>
        <Col xs={24} lg={12}>
          <Form.Item label="法人姓名" name="legalPersonName" rules={[{ required: true, message: '请输入法人姓名' }]}>
            <Input placeholder="请输入法人姓名" />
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
          <Form.Item
            label="注册地址"
            name="registeredRegion"
            help="由营业执照 OCR 自动填入，可重新上传营业执照更新"
            rules={[{ required: true, message: '请先上传营业执照识别注册地址' }]}
          >
            <AdministrativeDivisionCascader disabled={!values.licenseUploaded} />
          </Form.Item>
        </Col>
        <Col xs={24} lg={12}>
          <Form.Item
            label="详细地址"
            name="address"
            help="由营业执照 OCR 自动填入，可重新上传营业执照更新"
            rules={[{ required: true, message: '请先上传营业执照识别详细地址' }]}
          >
            <Input disabled={!values.licenseUploaded} maxLength={30} placeholder="上传营业执照后自动填入，可人工修改" />
          </Form.Item>
        </Col>
        <Col xs={24} lg={12}>
          <Form.Item
            label="无障碍支持标签"
            name="accessibilityTags"
            rules={[{ required: true, message: '请选择至少一个无障碍支持标签' }]}
          >
            <Select mode="multiple" placeholder="请选择平台配置的无障碍支持标签" options={[...accessibilityOptions]} />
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
    <Flex className="enterprise-logo-upload-control" align="center" gap={12} wrap>
      <input
        ref={fileInputRef}
        type="file"
        accept=".jpg,.jpeg,.png"
        hidden
        onChange={(event) => {
          onUpload(event.target.files?.[0]);
          event.currentTarget.value = '';
        }}
      />
      {uploaded && logoUrl ? (
        <CompanyLogoAvatar companyName={companyName} shortName={shortName} src={logoUrl} size={48} />
      ) : null}
      <Space className="enterprise-logo-upload-action" size={8} wrap>
        {uploaded ? (
          <Space className="enterprise-logo-upload-file" size={8}>
            <InboxOutlined style={{ color: '#1677ff' }} />
            <Typography.Text strong>{fileName}</Typography.Text>
            <Button size="small" danger icon={<DeleteOutlined />} onClick={onRemove}>
              删除
            </Button>
          </Space>
        ) : (
          <Button className="enterprise-upload-action-button" type="primary" icon={<UploadOutlined />} onClick={() => fileInputRef.current?.click()}>
            上传图片
          </Button>
        )}
      </Space>
      <Typography.Text type="secondary" className="enterprise-logo-upload-hint">
        支持 JPG、PNG，单个文件不超过 2MB；选择后会随公司资料一起保存。
      </Typography.Text>
    </Flex>
  );
}
