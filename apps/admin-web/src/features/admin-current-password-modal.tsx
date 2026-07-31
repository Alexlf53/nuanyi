'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Alert, Form, Input, Modal } from 'antd';

import { clearAdminSession } from './platform-pages/shared/admin-api-client';
import { AdminAuthApiError, changeAdminCurrentPassword } from './platform-pages/shared/admin-auth-client';

type CurrentPasswordFormValues = {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
};

export function AdminCurrentPasswordModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [form] = Form.useForm<CurrentPasswordFormValues>();
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(values: CurrentPasswordFormValues) {
    setError('');
    if (values.newPassword !== values.confirmPassword) {
      form.setFields([{ name: 'confirmPassword', errors: ['两次输入的密码不一致'] }]);
      return;
    }

    setIsSubmitting(true);
    try {
      await changeAdminCurrentPassword({
        currentPassword: values.currentPassword,
        newPassword: values.newPassword,
      });
      clearAdminSession();
      router.replace('/login');
    } catch (caught) {
      setError(caught instanceof AdminAuthApiError || caught instanceof Error ? caught.message : '密码修改失败');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <Modal
      title="修改密码"
      open={open}
      okText="保存"
      cancelText="取消"
      confirmLoading={isSubmitting}
      onCancel={onClose}
      onOk={() => form.submit()}
      afterClose={() => {
        form.resetFields();
        setError('');
      }}
      destroyOnHidden
    >
      {error ? <Alert type="error" showIcon title={error} style={{ marginBottom: 16 }} /> : null}
      <Form<CurrentPasswordFormValues> form={form} layout="vertical" onFinish={handleSubmit}>
        <Form.Item label="当前密码" name="currentPassword" rules={[{ required: true, message: '请输入当前密码' }]}>
          <Input.Password autoComplete="current-password" placeholder="请输入当前密码" />
        </Form.Item>
        <Form.Item label="新密码" name="newPassword" rules={[{ required: true, message: '请输入新密码' }, { min: 6, message: '密码至少 6 位' }]}>
          <Input.Password autoComplete="new-password" placeholder="请输入新密码" />
        </Form.Item>
        <Form.Item label="确认新密码" name="confirmPassword" rules={[{ required: true, message: '请再次输入新密码' }]}>
          <Input.Password autoComplete="new-password" placeholder="请再次输入新密码" />
        </Form.Item>
      </Form>
    </Modal>
  );
}
