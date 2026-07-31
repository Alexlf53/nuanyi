'use client';

import { ApplicationStatus } from '@nuanyi/shared-kernel';
import { Alert, Form, Input, Modal, Select } from 'antd';
import { useEffect } from 'react';
import { useAdminAssigneeOptions } from './admin-assignee-options';
import {
  deliveryStatusLabelMap,
  leadPoolCompletionReasonLabelMap,
} from './lead-pool-api';
import type {
  DeliveryStatus,
  LeadPoolCompletionReason,
  LeadPoolDetail,
  LeadPoolRow,
} from './lead-pool-api';

export type LeadPoolAssignFormValues = { assignedTo: string };
export type LeadPoolUnifiedFollowupFormValues = {
  contactTarget: 'candidate' | 'enterprise';
  applicationStatus: DeliveryStatus;
  note?: string;
  interviewTime?: string;
  interviewMethod?: string;
  interviewAddress?: string;
  contactName?: string;
  contactMobile?: string;
};
export type LeadPoolCompleteFormValues = { reason: LeadPoolCompletionReason };

type Props = {
  actionLead: LeadPoolRow | LeadPoolDetail | null;
  isAssignOpen: boolean;
  isFollowupOpen: boolean;
  isCompleteOpen: boolean;
  isSubmitting: boolean;
  onAssignCancel: () => void;
  onFollowupCancel: () => void;
  onCompleteCancel: () => void;
  onAssignSubmit: (values: LeadPoolAssignFormValues) => void;
  onFollowupSubmit: (values: LeadPoolUnifiedFollowupFormValues) => void;
  onCompleteSubmit: (values: LeadPoolCompleteFormValues) => void;
};

const completionReasonOptions = Object.entries(
  leadPoolCompletionReasonLabelMap,
).map(([value, label]) => ({ label, value }));
const applicationStatusOptions = [
  ApplicationStatus.Submitted,
  ApplicationStatus.Viewed,
  ApplicationStatus.NotSuitable,
  ApplicationStatus.Cancelled,
  ApplicationStatus.InterviewInvited,
].map((value) => ({ label: deliveryStatusLabelMap[value], value }));

export function LeadPoolActionDialogs({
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
}: Props) {
  const [assignForm] = Form.useForm<LeadPoolAssignFormValues>();
  const [followupForm] = Form.useForm<LeadPoolUnifiedFollowupFormValues>();
  const [completeForm] = Form.useForm<LeadPoolCompleteFormValues>();
  const applicationStatus = Form.useWatch('applicationStatus', followupForm);
  const assignees = useAdminAssigneeOptions(isAssignOpen);

  useEffect(() => {
    if (isAssignOpen && actionLead) {
      assignForm.resetFields();
    }
  }, [actionLead, assignForm, isAssignOpen]);

  useEffect(() => {
    if (isFollowupOpen && actionLead) {
      followupForm.resetFields();
      followupForm.setFieldsValue({
        contactTarget: 'candidate',
        applicationStatus: actionLead.applicationStatus,
      });
    }
  }, [actionLead, followupForm, isFollowupOpen]);

  useEffect(() => {
    if (isCompleteOpen) completeForm.resetFields();
  }, [completeForm, isCompleteOpen]);

  return (
    <>
      <Modal
        title={
          actionLead?.leadStatus === 'pending_assignment'
            ? '分配线索'
            : '再次分配'
        }
        open={isAssignOpen}
        okText="提交"
        cancelText="取消"
        confirmLoading={isSubmitting}
        okButtonProps={{ disabled: assignees.loading || Boolean(assignees.errorMessage) }}
        cancelButtonProps={{ disabled: isSubmitting }}
        onCancel={onAssignCancel}
        onOk={() => void assignForm.validateFields().then(onAssignSubmit)}
      >
        <Form form={assignForm} layout="vertical">
          {assignees.errorMessage ? <Alert type="error" showIcon title={assignees.errorMessage} style={{ marginBottom: 16 }} /> : null}
          <Form.Item
            label="分配给"
            name="assignedTo"
            rules={[{ required: true, message: '请选择分配对象' }]}
          >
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
        title="跟进"
        open={isFollowupOpen}
        okText="保存"
        cancelText="取消"
        confirmLoading={isSubmitting}
        cancelButtonProps={{ disabled: isSubmitting }}
        onCancel={onFollowupCancel}
        onOk={() => void followupForm.validateFields().then(onFollowupSubmit)}
      >
        <Form form={followupForm} layout="vertical">
          <Form.Item
            label="跟进对象"
            name="contactTarget"
            rules={[{ required: true, message: '请选择跟进对象' }]}
          >
            <Select
              options={[
                { label: '求职者', value: 'candidate' },
                { label: '公司', value: 'enterprise' },
              ]}
            />
          </Form.Item>
          <Form.Item
            label="最新状态"
            name="applicationStatus"
            rules={[{ required: true, message: '请选择最新状态' }]}
          >
            <Select options={applicationStatusOptions} />
          </Form.Item>
          <Form.Item label="跟进内容" name="note">
            <Input.TextArea
              rows={5}
              placeholder="记录本次跟进内容"
              maxLength={500}
              showCount
            />
          </Form.Item>
          {applicationStatus === ApplicationStatus.InterviewInvited ? (
            <>
              <Form.Item
                label="面试时间"
                name="interviewTime"
                rules={[{ required: true, message: '请填写面试时间' }]}
              >
                <Input placeholder="如 2026-07-09 15:00" />
              </Form.Item>
              <Form.Item label="面试方式" name="interviewMethod">
                <Input maxLength={40} />
              </Form.Item>
              <Form.Item label="地点 / 链接" name="interviewAddress">
                <Input maxLength={120} />
              </Form.Item>
              <Form.Item label="联系人" name="contactName">
                <Input maxLength={60} />
              </Form.Item>
              <Form.Item label="联系电话" name="contactMobile">
                <Input maxLength={30} />
              </Form.Item>
            </>
          ) : null}
        </Form>
      </Modal>
      <Modal
        title="完单"
        open={isCompleteOpen}
        okText="提交"
        cancelText="取消"
        confirmLoading={isSubmitting}
        cancelButtonProps={{ disabled: isSubmitting }}
        onCancel={onCompleteCancel}
        onOk={() => void completeForm.validateFields().then(onCompleteSubmit)}
      >
        <Form form={completeForm} layout="vertical">
          <Form.Item
            label="完单原因"
            name="reason"
            rules={[{ required: true, message: '请选择完单原因' }]}
          >
            <Select
              placeholder="选择完单原因"
              options={completionReasonOptions}
            />
          </Form.Item>
          <Form.Item label="备注" extra="完单仅需选择原因，备注无需填写。">
            <Input.TextArea rows={4} placeholder="无需填写" disabled />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
