'use client';

import { Form, Input, Modal, Select } from 'antd';
import { useEffect } from 'react';
import { leadPoolCompletionReasonLabelMap } from './lead-pool-api';
import type { LeadPoolCompletionReason, LeadPoolDetail, LeadPoolRow } from './lead-pool-api';

export type LeadPoolAssignFormValues = {
  assignedTo: string;
};

export type LeadPoolFollowupFormValues = {
  note: string;
  contactTarget: 'candidate' | 'enterprise';
  nextFollowAt?: string;
};

export type LeadPoolCompleteFormValues = {
  reason: LeadPoolCompletionReason;
};

type LeadPoolActionDialogsProps = {
  actionLead: LeadPoolRow | LeadPoolDetail | null;
  isAssignOpen: boolean;
  isFollowupOpen: boolean;
  isCompleteOpen: boolean;
  isSubmitting: boolean;
  onAssignCancel: () => void;
  onFollowupCancel: () => void;
  onCompleteCancel: () => void;
  onAssignSubmit: (values: LeadPoolAssignFormValues) => void;
  onFollowupSubmit: (values: LeadPoolFollowupFormValues) => void;
  onCompleteSubmit: (values: LeadPoolCompleteFormValues) => void;
};

const completionReasonOptions = Object.entries(leadPoolCompletionReasonLabelMap).map(([value, label]) => ({
  label,
  value,
}));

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
}: LeadPoolActionDialogsProps) {
  const [assignForm] = Form.useForm<LeadPoolAssignFormValues>();
  const [followupForm] = Form.useForm<LeadPoolFollowupFormValues>();
  const [completeForm] = Form.useForm<LeadPoolCompleteFormValues>();

  useEffect(() => {
    if (!isAssignOpen || !actionLead) {
      return;
    }

    assignForm.setFieldsValue({
      assignedTo: actionLead.currentStaff === '待分配' ? 'platform-auditor-demo' : actionLead.currentStaff,
    });
  }, [actionLead, assignForm, isAssignOpen]);

  useEffect(() => {
    if (!isFollowupOpen) {
      return;
    }

    followupForm.resetFields();
    followupForm.setFieldValue('contactTarget', 'candidate');
  }, [followupForm, isFollowupOpen]);

  useEffect(() => {
    if (isCompleteOpen) {
      completeForm.resetFields();
    }
  }, [completeForm, isCompleteOpen]);

  return (
    <>
      <Modal
        title={actionLead?.leadStatus === 'pending_assignment' ? '分配线索' : '再次分配'}
        open={isAssignOpen}
        okText="提交"
        cancelText="取消"
        confirmLoading={isSubmitting}
        cancelButtonProps={{ disabled: isSubmitting }}
        onCancel={() => {
          if (!isSubmitting) {
            onAssignCancel();
          }
        }}
        onOk={() => {
          void assignForm.validateFields().then(onAssignSubmit);
        }}
      >
        <Form form={assignForm} layout="vertical">
          <Form.Item
            label="分配给"
            name="assignedTo"
            rules={[{ required: true, message: '请输入分配对象' }]}
          >
            <Input placeholder="输入客服或运营人员标识" maxLength={60} />
          </Form.Item>
        </Form>
      </Modal>
      <Modal
        title={actionLead?.leadStatus === 'following' ? '继续跟进' : '录入跟进'}
        open={isFollowupOpen}
        okText="提交"
        cancelText="取消"
        confirmLoading={isSubmitting}
        cancelButtonProps={{ disabled: isSubmitting }}
        onCancel={() => {
          if (!isSubmitting) {
            onFollowupCancel();
          }
        }}
        onOk={() => {
          void followupForm.validateFields().then(onFollowupSubmit);
        }}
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
                { label: '企业', value: 'enterprise' },
              ]}
            />
          </Form.Item>
          <Form.Item
            label="跟进内容"
            name="note"
            rules={[{ required: true, message: '请录入跟进内容' }]}
          >
            <Input.TextArea rows={5} placeholder="记录本次跟进内容" maxLength={500} showCount />
          </Form.Item>
          <Form.Item label="下次跟进时间" name="nextFollowAt">
            <Input placeholder="如 2026-07-03 10:00" />
          </Form.Item>
        </Form>
      </Modal>
      <Modal
        title="完单"
        open={isCompleteOpen}
        okText="提交"
        cancelText="取消"
        confirmLoading={isSubmitting}
        cancelButtonProps={{ disabled: isSubmitting }}
        onCancel={() => {
          if (!isSubmitting) {
            onCompleteCancel();
          }
        }}
        onOk={() => {
          void completeForm.validateFields().then(onCompleteSubmit);
        }}
      >
        <Form form={completeForm} layout="vertical">
          <Form.Item
            label="完单原因"
            name="reason"
            rules={[{ required: true, message: '请选择完单原因' }]}
          >
            <Select placeholder="选择完单原因" options={completionReasonOptions} />
          </Form.Item>
          <Form.Item
            label="备注"
            extra="当前 API 只保存完单原因，备注不随本次完单提交。"
          >
            <Input.TextArea
              rows={4}
              placeholder="不随本次完单提交"
              disabled
            />
          </Form.Item>
        </Form>
      </Modal>
    </>
  );
}
