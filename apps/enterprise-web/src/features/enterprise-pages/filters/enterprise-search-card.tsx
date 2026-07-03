import { Card, Form } from 'antd';
import type { FormProps } from 'antd';
import type { ReactNode } from 'react';

import {
  ENTERPRISE_FILTER_FORM_CLASS_NAME,
  ENTERPRISE_FILTER_GRID_CLASS_NAME,
  joinEnterpriseFilterClassNames,
} from './enterprise-filter-layout';

type EnterpriseSearchCardProps<Values extends object> = Omit<FormProps<Values>, 'children' | 'className' | 'layout'> & {
  children: ReactNode;
  className?: string;
};

export function EnterpriseSearchCard<Values extends object>({
  children,
  className,
  ...formProps
}: EnterpriseSearchCardProps<Values>) {
  return (
    <Card>
      <Form<Values>
        {...formProps}
        className={joinEnterpriseFilterClassNames(ENTERPRISE_FILTER_FORM_CLASS_NAME, className)}
        layout="vertical"
      >
        <div className={ENTERPRISE_FILTER_GRID_CLASS_NAME}>{children}</div>
      </Form>
    </Card>
  );
}
