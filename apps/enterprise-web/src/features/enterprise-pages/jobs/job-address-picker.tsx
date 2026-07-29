import { Button, Form, Space, Typography, type FormInstance } from 'antd';

import {
  JobAddressCreateModal,
  JobAddressSelectorModal,
} from '../jobs-management-board.addresses';
import type {
  EnterpriseJobAddressCreateValues,
  EnterpriseJobAddressOption,
} from './job-publish-address-book';

export function JobAddressPickerField(input: {
  addressValidationMessage?: string;
  onOpenAddressSelector?: () => void;
  selectedAddressRegionText?: string;
  selectedAddressSummary: string;
}) {
  return (
    <Form.Item
      label="工作地址"
      validateStatus={input.addressValidationMessage ? 'error' : undefined}
      help={input.addressValidationMessage}
    >
      <div className={`enterprise-job-address-summary-card${input.addressValidationMessage ? ' enterprise-job-address-summary-card-error' : ''}`}>
        <Space direction="vertical" size={4} style={{ width: '100%' }}>
          <Typography.Text strong>{input.selectedAddressSummary}</Typography.Text>
          <Typography.Text type="secondary">
            {input.selectedAddressRegionText ?? '支持选择已有地址或新增地址'}
          </Typography.Text>
        </Space>
        <Button onClick={input.onOpenAddressSelector}>选择地址</Button>
      </div>
    </Form.Item>
  );
}

export function JobAddressPickerDialogs(input: {
  addressCreateForm: FormInstance<EnterpriseJobAddressCreateValues>;
  addressCreateOpen: boolean;
  addressSelectorOpen: boolean;
  addresses: EnterpriseJobAddressOption[];
  selectedAddress?: EnterpriseJobAddressOption;
  editingAddress: boolean;
  onCancelCreateAddress: () => void;
  onCancelSelectAddress: () => void;
  onCreateAddress: () => void;
  onEditAddress: (address: EnterpriseJobAddressOption) => void;
  onDeleteAddress: (address: EnterpriseJobAddressOption) => void;
  onSubmitCreateAddress: () => void;
  onUseAddress: (address: EnterpriseJobAddressOption) => void;
}) {
  return (
    <>
      <JobAddressSelectorModal
        open={input.addressSelectorOpen}
        addresses={input.addresses}
        selectedAddress={input.selectedAddress}
        onCancel={input.onCancelSelectAddress}
        onCreateAddress={input.onCreateAddress}
        onEditAddress={input.onEditAddress}
        onDeleteAddress={input.onDeleteAddress}
        onUseAddress={input.onUseAddress}
      />

      <JobAddressCreateModal
        form={input.addressCreateForm}
        open={input.addressCreateOpen}
        editing={input.editingAddress}
        onCancel={input.onCancelCreateAddress}
        onSubmit={input.onSubmitCreateAddress}
      />
    </>
  );
}
