import { Button } from 'antd';

export function EnterpriseLoginSubmitButton({ submitting }: { submitting: boolean }) {
  return (
    <Button type="primary" htmlType="submit" block loading={submitting} disabled={submitting}>
      登录企业端
    </Button>
  );
}
