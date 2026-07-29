'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Alert, Form, Input, Modal } from 'antd';

import { changeEnterpriseCurrentPassword, EnterpriseAuthApiError } from './enterprise-auth-client';
import { clearEnterpriseSession, getEnterpriseAuthSessionFromBrowser } from './enterprise-session';

interface CurrentPasswordFormValues {
  newPassword: string;
  confirmPassword: string;
}

export function EnterpriseCurrentPasswordModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const router = useRouter();
  const [form] = Form.useForm<CurrentPasswordFormValues>();
  const [error, setError] = useState('');

  async function submit(values: CurrentPasswordFormValues) {
    setError('');
    if (values.newPassword !== values.confirmPassword) {
      form.setFields([{ name: 'confirmPassword', errors: ['两次输入的密码不一致'] }]);
      return;
    }

    try {
      await changeEnterpriseCurrentPassword(values.newPassword, getEnterpriseAuthSessionFromBrowser().token);
      clearEnterpriseSession();
      router.replace('/login');
    } catch (caught) {
      setError(caught instanceof EnterpriseAuthApiError || caught instanceof Error ? caught.message : '密码修改失败');
    }
  }

  return (
    <Modal
      title="修改密码"
      open={open}
      okText="保存"
      cancelText="稍后再说"
      onCancel={onClose}
      onOk={() => form.submit()}
      destroyOnHidden
    >
      {error ? <Alert type="error" showIcon title={error} style={{ marginBottom: 16 }} /> : null}
      <Form<CurrentPasswordFormValues> form={form} layout="vertical" onFinish={submit}>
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
