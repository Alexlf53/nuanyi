import { FileSearchOutlined } from '@ant-design/icons';
import { Button, Form, Space, type FormProps, type SpaceProps } from 'antd';
import type { ReactNode } from 'react';

import { ENTERPRISE_FILTER_ACTIONS_CLASS_NAME } from './enterprise-filter-layout';
import { EnterpriseSearchCard } from './enterprise-search-card';

interface EnterpriseFilterBarProps<Values extends object> {
  actionsSize?: SpaceProps['size'];
  actionsWrap?: boolean;
  children: ReactNode;
  form: FormProps<Values>['form'];
  initialValues?: FormProps<Values>['initialValues'];
  onFinish: NonNullable<FormProps<Values>['onFinish']>;
  onReset: () => void;
  resetIcon?: ReactNode;
}

export function EnterpriseFilterBar<Values extends object>({
  actionsSize,
  actionsWrap,
  children,
  form,
  initialValues,
  onFinish,
  onReset,
  resetIcon,
}: EnterpriseFilterBarProps<Values>) {
  return (
    <EnterpriseSearchCard<Values> form={form} initialValues={initialValues} onFinish={onFinish}>
      {children}
      <div className={ENTERPRISE_FILTER_ACTIONS_CLASS_NAME}>
        <Form.Item label=" ">
          <Space size={actionsSize} wrap={actionsWrap}>
            <Button type="primary" htmlType="submit" icon={<FileSearchOutlined />}>查询</Button>
            <Button icon={resetIcon} onClick={onReset}>重置</Button>
          </Space>
        </Form.Item>
      </div>
    </EnterpriseSearchCard>
  );
}
