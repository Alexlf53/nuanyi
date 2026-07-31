'use client';

import { Alert, Form, Input, Modal, Select } from 'antd';
import { useEffect } from 'react';
import { useAdminAssigneeOptions } from '../leads/admin-assignee-options';
import { officialLeadCompletionReasonLabelMap } from './official-leads-meta';
import type {
  CompanyOnboardingOfficialLeadDetail,
  CompanyOnboardingOfficialLeadRow,
  DisabilityRegistrationOfficialLeadDetail,
  DisabilityRegistrationOfficialLeadRow,
} from './official-leads-contract';

export type OfficialLeadAssignFormValues = {
  assignedTo: string;
};

export type OfficialLeadFollowupFormValues = {
  note: string;
  contactTarget: 'enterprise' | 'jobseeker';
  nextFollowAt?: string;
};

export type OfficialLeadCompleteFormValues = {
  reason: keyof typeof officialLeadCompletionReasonLabelMap;
};

type OfficialLeadRow =
  | CompanyOnboardingOfficialLeadRow
  | CompanyOnboardingOfficialLeadDetail
  | DisabilityRegistrationOfficialLeadRow
  | DisabilityRegistrationOfficialLeadDetail;

type OfficialLeadActionDialogsProps = {
  actionLead: OfficialLeadRow | null;
  isAssignOpen: boolean;
  isFollowupOpen: boolean;
  isCompleteOpen: boolean;
  isSubmitting: boolean;
  onAssignCancel: () => void;
  onFollowupCancel: () => void;
  onCompleteCancel: () => void;
  onAssignSubmit: (values: OfficialLeadAssignFormValues) => void;
  onFollowupSubmit: (values: OfficialLeadFollowupFormValues) => void;
  onCompleteSubmit: (values: OfficialLeadCompleteFormValues) => void;
};

const completionReasonOptions = Object.entries(officialLeadCompletionReasonLabelMap).map(([value, label]) => ({
  label,
  value,
}));

export function OfficialLeadActionDialogs({
  actionLead,
  isAssignOpen,
  isFollowupOpen,
  isCompleteOpen,
  isSubmitting,
  onAssignCancel,
  onFollowupCancel,
  onCompleteCancel,
  onAssignSubmit,
  onFollowupSubmit,
  onCompleteSubmit,
}: OfficialLeadActionDialogsProps) {
  const [assignForm] = Form.useForm<OfficialLeadAssignFormValues>();
  const [followupForm] = Form.useForm<OfficialLeadFollowupFormValues>();
  const [completeForm] = Form.useForm<OfficialLeadCompleteFormValues>();
  const assignees = useAdminAssigneeOptions(isAssignOpen);

  useEffect(() => {
    if (!isAssignOpen || !actionLead) {
      return;
    }

    assignForm.resetFields();
  }, [actionLead, assignForm, isAssignOpen]);

  useEffect(() => {
    if (!isFollowupOpen) {
      return;
    }

    followupForm.resetFields();
    followupForm.setFieldValue('contactTarget', 'contact');
  }, [followupForm, isFollowupOpen]);

  useEffect(() => {
    if (isCompleteOpen) {
      completeForm.resetFields();
    }
  }, [completeForm, isCompleteOpen]);

  return (
    <>
      <Modal
        title={actionLead?.leadStatus === 'pending_assignment' ? '分配线索' : '重新分配'}
        open={isAssignOpen}
        okText="提交"
        cancelText="取消"
        confirmLoading={isSubmitting}
        okButtonProps={{ disabled: assignees.loading || Boolean(assignees.errorMessage) }}
        cancelButtonProps={{ disabled: isSubmitting }}
        onCancel={() => !isSubmitting && onAssignCancel()}
        onOk={() => void assignForm.validateFields().then(onAssignSubmit)}
      >
        <Form form={assignForm} layout="vertical">
          {assignees.errorMessage ? <Alert type="error" showIcon title={assignees.errorMessage} style={{ marginBottom: 16 }} /> : null}
          <Form.Item label="分配给" name="assignedTo" rules={[{ required: true, message: '请选择分配对象' }]}>
            <Select
              loading={assignees.loading}
              disabled={assignees.loading || Boolean(assignees.errorMessage)}
              options={assignees.options}
              placeholder="请选择账号"
            />
          </Form.Item>
        </Form>
      </Modal>
      <Modal
        title={actionLead?.leadStatus === 'following' ? '继续跟进' : '记录跟进'}
        open={isFollowupOpen}
        okText="提交"
        cancelText="取消"
        confirmLoading={isSubmitting}
        cancelButtonProps={{ disabled: isSubmitting }}
        onCancel={() => !isSubmitting && onFollowupCancel()}
        onOk={() => void followupForm.validateFields().then(onFollowupSubmit)}
      >
        <Form form={followupForm} layout="vertical">
          <Form.Item label="跟进对象" name="contactTarget" rules={[{ required: true, message: '请选择跟进对象' }]}>
            <Select options={[{ label: '提交联系人', value: actionLead?.kind === 'company_onboarding' ? 'enterprise' : 'jobseeker' }]} />
          </Form.Item>
          <Form.Item label="跟进内容" name="note" rules={[{ required: true, message: '请录入跟进内容' }]}>
            <Input.TextArea rows={5} placeholder="记录本次联系情况和下一步安排" maxLength={500} showCount />
          </Form.Item>
          <Form.Item label="下次跟进时间" name="nextFollowAt">
            <Input placeholder="如 2026-07-10 14:00" />
          </Form.Item>
        </Form>
      </Modal>
      <Modal
        title="标记完单"
        open={isCompleteOpen}
        okText="提交"
        cancelText="取消"
        confirmLoading={isSubmitting}
        cancelButtonProps={{ disabled: isSubmitting }}
        onCancel={() => !isSubmitting && onCompleteCancel()}
        onOk={() => void completeForm.validateFields().then(onCompleteSubmit)}
      >
        <Form form={completeForm} layout="vertical">
          <Form.Item label="完单原因" name="reason" rules={[{ required: true, message: '请选择完单原因' }]}>
            <Select placeholder="选择完单原因" options={completionReasonOptions} />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
