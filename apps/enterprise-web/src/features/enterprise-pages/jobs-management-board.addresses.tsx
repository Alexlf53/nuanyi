import {
  Button,
  Card,
  Col,
  Form,
  Input,
  Modal,
  Radio,
  Row,
  Space,
  Typography,
  type FormInstance,
} from 'antd';

import { AdministrativeDivisionCascader } from './company/administrative-division-cascader';
import type {
  EnterpriseJobAddressCreateValues,
  EnterpriseJobAddressOption,
} from './jobs/job-publish-address-book';
import {
  getEnterpriseJobAddressRegionText,
} from './jobs/job-publish-address-book';

export function JobAddressSelectorModal(input: {
  open: boolean;
  addresses: EnterpriseJobAddressOption[];
  selectedAddress?: EnterpriseJobAddressOption;
  onCancel: () => void;
  onUseAddress: (address: EnterpriseJobAddressOption) => void;
  onCreateAddress: () => void;
  onEditAddress: (address: EnterpriseJobAddressOption) => void;
  onDeleteAddress: (address: EnterpriseJobAddressOption) => void;
}) {
  return (
    <Modal
      title="选择已有地址"
      open={input.open}
      width={720}
      footer={(
        <Space>
          <Button onClick={input.onCancel}>取消</Button>
          <Button type="primary" onClick={input.onCreateAddress}>新增地址</Button>
        </Space>
      )}
      onCancel={input.onCancel}
    >
      <Space direction="vertical" size={12} style={{ width: '100%' }}>
        {input.addresses.map((address) => {
          const isSelected = input.selectedAddress?.id === address.id;
          return (
            <Card
              key={address.id}
              className={isSelected ? 'enterprise-job-address-card enterprise-job-address-card-active' : 'enterprise-job-address-card'}
              size="small"
            >
              <Row gutter={16} align="middle" wrap={false}>
                <Col flex="auto">
                  <Space direction="vertical" size={4}>
                    <Typography.Text strong>{address.label}</Typography.Text>
                    <Typography.Text type="secondary">
                      {getEnterpriseJobAddressRegionText(address)}
                    </Typography.Text>
                    <Typography.Text>{address.address}</Typography.Text>
                  </Space>
                </Col>
                <Col flex="none">
                  <Space size={0} wrap={false}>
                    {!address.isRegisteredAddress ? (
                      <>
                        <Button type="link" onClick={() => input.onEditAddress(address)}>编辑</Button>
                        <Button danger type="link" onClick={() => input.onDeleteAddress(address)}>删除</Button>
                      </>
                    ) : null}
                    <Radio checked={isSelected} onChange={() => input.onUseAddress(address)}>
                      使用
                    </Radio>
                  </Space>
                </Col>
              </Row>
            </Card>
          );
        })}
      </Space>
    </Modal>
  );
}

export function JobAddressCreateModal(input: {
  form: FormInstance<EnterpriseJobAddressCreateValues>;
  open: boolean;
  editing: boolean;
  onCancel: () => void;
  onSubmit: () => void;
}) {
  return (
    <Modal
      title={input.editing ? '编辑地址' : '新增地址'}
      open={input.open}
      width={560}
      okText="保存并使用"
      cancelText="取消"
      onOk={input.onSubmit}
      onCancel={input.onCancel}
    >
      <Form form={input.form} layout="vertical" requiredMark={false}>
        <Form.Item
          label="地址名称"
          name="label"
          rules={[
            { required: true, message: '请输入地址名称' },
            { max: 12, message: '地址名称需在 12 个字以内' },
          ]}
        >
          <Input maxLength={12} placeholder="例如：滨江办公点" />
        </Form.Item>
        <Form.Item
          label="所在地区"
          name="regionPath"
          rules={[{ required: true, message: '请选择所在地区' }]}
        >
          <AdministrativeDivisionCascader />
        </Form.Item>
        <Form.Item
          label="详细地址"
          name="address"
          rules={[
            { required: true, message: '请输入详细地址' },
            { max: 30, message: '详细地址需在 30 个字以内' },
          ]}
        >
          <Input maxLength={30} showCount placeholder="请输入详细地址" />
        </Form.Item>
      </Form>
    </Modal>
  );
}
