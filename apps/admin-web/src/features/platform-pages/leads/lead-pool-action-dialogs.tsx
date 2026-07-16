'use client';

import { ApplicationStatus, InterviewStatus } from '@nuanyi/shared-kernel';
import { Form, Input, Modal, Select } from 'antd';
import { useEffect } from 'react';
import {
  deliveryStatusLabelMap,
  interviewStatusLabelMap,
  leadPoolCompletionReasonLabelMap,
} from './lead-pool-api';
import type {
  DeliveryStatus,
  LeadPoolCompletionReason,
  LeadPoolDetail,
  LeadPoolInterviewStatus,
  LeadPoolRow,
} from './lead-pool-api';

export type LeadPoolAssignFormValues = {
  assignedTo: string;
};

export type LeadPoolFollowupFormValues = {
  note: string;
  contactTarget: 'candidate' | 'enterprise';
  contactResult: 'follow_recorded';
  nextFollowAt?: string;
};

export type LeadPoolCompleteFormValues = {
  reason: LeadPoolCompletionReason;
};

export type LeadPoolOverrideStatusFormValues = {
  applicationStatus: DeliveryStatus;
  contactTarget: 'candidate' | 'enterprise';
  note: string;
  interviewStatus?: LeadPoolInterviewStatus;
  interviewAt?: string;
  interviewMode?: string;
  interviewLocation?: string;
};

type LeadPoolActionDialogsProps = {
  actionLead: LeadPoolRow | LeadPoolDetail | null;
  isAssignOpen: boolean;
  isFollowupOpen: boolean;
  isCompleteOpen: boolean;
  isOverrideStatusOpen: boolean;
  isSubmitting: boolean;
  onAssignCancel: () => void;
  onFollowupCancel: () => void;
  onCompleteCancel: () => void;
  onOverrideStatusCancel: () => void;
  onAssignSubmit: (values: LeadPoolAssignFormValues) => void;
  onFollowupSubmit: (values: LeadPoolFollowupFormValues) => void;
  onCompleteSubmit: (values: LeadPoolCompleteFormValues) => void;
  onOverrideStatusSubmit: (values: LeadPoolOverrideStatusFormValues) => void;
};

const completionReasonOptions = Object.entries(leadPoolCompletionReasonLabelMap).map(([value, label]) => ({
  label,
  value,
}));

const overrideStatusOptions = [
  ApplicationStatus.Submitted,
  ApplicationStatus.Viewed,
  ApplicationStatus.SuitablePendingInvite,
  ApplicationStatus.NotSuitable,
  ApplicationStatus.Cancelled,
  ApplicationStatus.InterviewInvited,
].map((value) => ({
  label: deliveryStatusLabelMap[value],
  value,
}));

const interviewStatusOptions = [
  InterviewStatus.PendingConfirmation,
  InterviewStatus.PendingInterview,
  InterviewStatus.Passed,
  InterviewStatus.NotPassed,
  InterviewStatus.Rejected,
  InterviewStatus.Cancelled,
  InterviewStatus.Expired,
].map((value) => ({
  label: interviewStatusLabelMap[value],
  value,
}));

function shouldShowInterviewFields(applicationStatus?: DeliveryStatus) {
  return applicationStatus === ApplicationStatus.InterviewInvited;
}

export function LeadPoolActionDialogs({
  actionLead,
  isAssignOpen,
  isFollowupOpen,
  isCompleteOpen,
  isOverrideStatusOpen,
  isSubmitting,
  onAssignCancel,
  onFollowupCancel,
  onCompleteCancel,
  onOverrideStatusCancel,
  onAssignSubmit,
  onFollowupSubmit,
  onCompleteSubmit,
  onOverrideStatusSubmit,
}: LeadPoolActionDialogsProps) {
  const [assignForm] = Form.useForm<LeadPoolAssignFormValues>();
  const [followupForm] = Form.useForm<LeadPoolFollowupFormValues>();
  const [completeForm] = Form.useForm<LeadPoolCompleteFormValues>();
  const [overrideStatusForm] = Form.useForm<LeadPoolOverrideStatusFormValues>();
  const overrideApplicationStatus = Form.useWatch('applicationStatus', overrideStatusForm);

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
    followupForm.setFieldsValue({
      contactTarget: 'candidate',
      contactResult: 'follow_recorded',
    });
  }, [followupForm, isFollowupOpen]);

  useEffect(() => {
    if (isCompleteOpen) {
      completeForm.resetFields();
    }
  }, [completeForm, isCompleteOpen]);

  useEffect(() => {
    if (!isOverrideStatusOpen) {
      return;
    }

    overrideStatusForm.resetFields();
    overrideStatusForm.setFieldsValue({
      applicationStatus: actionLead?.applicationStatus ?? ApplicationStatus.Submitted,
      contactTarget: 'candidate',
      note: '',
      interviewStatus: actionLead?.interviewStatus ?? InterviewStatus.PendingConfirmation,
      interviewMode: '',
      interviewLocation: '',
    });
  }, [actionLead, isOverrideStatusOpen, overrideStatusForm]);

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
                { label: '公司', value: 'enterprise' },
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
          <Form.Item label="沟通结果" name="contactResult">
            <Select
              disabled
              options={[{ label: '已记录', value: 'follow_recorded' }]}
            />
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
            extra="完单仅需选择原因，备注无需填写。"
          >
            <Input.TextArea
              rows={4}
              placeholder="无需填写"
              disabled
            />
          </Form.Item>
        </Form>
      </Modal>
      <Modal
        title="代录状态"
        open={isOverrideStatusOpen}
        okText="提交"
        cancelText="取消"
        confirmLoading={isSubmitting}
        cancelButtonProps={{ disabled: isSubmitting }}
        onCancel={() => {
          if (!isSubmitting) {
            onOverrideStatusCancel();
          }
        }}
        onOk={() => {
          void overrideStatusForm.validateFields().then(onOverrideStatusSubmit);
        }}
      >
        <Form form={overrideStatusForm} layout="vertical">
          <Form.Item
            label="目标状态"
            name="applicationStatus"
            rules={[{ required: true, message: '请选择目标状态' }]}
          >
            <Select options={overrideStatusOptions} />
          </Form.Item>
          <Form.Item
            label="沟通对象"
            name="contactTarget"
            rules={[{ required: true, message: '请选择沟通对象' }]}
          >
            <Select
              options={[
                { label: '求职者', value: 'candidate' },
                { label: '公司', value: 'enterprise' },
              ]}
            />
          </Form.Item>
          <Form.Item
            label="代录原因 / 跟进内容"
            name="note"
            rules={[{ required: true, message: '请填写代录原因或跟进内容' }]}
          >
            <Input.TextArea rows={4} placeholder="记录本次状态变更原因和沟通内容" maxLength={500} showCount />
          </Form.Item>
          {shouldShowInterviewFields(overrideApplicationStatus) ? (
            <>
              <Form.Item
                label="面试状态"
                name="interviewStatus"
                rules={[{ required: true, message: '请选择面试状态' }]}
              >
                <Select options={interviewStatusOptions} />
              </Form.Item>
              <Form.Item
                label="面试时间"
                name="interviewAt"
                rules={[{ required: true, message: '请填写面试时间' }]}
              >
                <Input placeholder="如 2026-07-09 15:00" />
              </Form.Item>
              <Form.Item label="面试方式" name="interviewMode">
                <Input placeholder="如 线下面试 / 视频面试" maxLength={40} />
              </Form.Item>
              <Form.Item label="地点 / 链接" name="interviewLocation">
                <Input placeholder="填写面试地点或线上链接" maxLength={120} />
              </Form.Item>
            </>
          ) : null}
        </Form>
      </Modal>
    </>
  );
}
