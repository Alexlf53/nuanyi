import { Col, Form, InputNumber, Radio, Row, Select } from 'antd';

import { enterpriseJobSalaryMonthsOptions } from './job-management-adapter';

export function JobSalaryRangeFields(input: {
  salaryNegotiable: boolean | undefined;
  validateSalaryValue: (label: string, value: number | undefined) => Promise<void>;
  validateSalaryRangeMax: (value: number | undefined) => Promise<void>;
}) {
  return (
    <Row gutter={12} align="bottom">
      <Col xs={24} md={6}>
        <Form.Item name="salaryNegotiable">
          <Radio.Group style={{ display: 'flex', justifyContent: 'space-between' }}>
            <Radio value={true}>面议</Radio>
            <Radio value={false}>薪资：</Radio>
          </Radio.Group>
        </Form.Item>
      </Col>
      <Col xs={24} md={6}>
        <Form.Item
          name={['salaryRange', 'min']}
          rules={[
            {
              validator: (_, value: number | undefined) => input.validateSalaryValue('最低薪资', value),
            },
          ]}
        >
          <InputNumber
            disabled={input.salaryNegotiable}
            step={1000}
            placeholder="最低薪资"
            style={{ width: '100%' }}
          />
        </Form.Item>
      </Col>
      <Col xs={24} md={6}>
        <Form.Item
          name={['salaryRange', 'max']}
          dependencies={[['salaryRange', 'min'], 'salaryNegotiable']}
          rules={[
            {
              validator: (_, value: number | undefined) => input.validateSalaryRangeMax(value),
            },
          ]}
        >
          <InputNumber
            disabled={input.salaryNegotiable}
            step={1000}
            placeholder="最高薪资"
            style={{ width: '100%' }}
          />
        </Form.Item>
      </Col>
      <Col xs={24} md={6}>
        <Form.Item
          name={['salaryRange', 'months']}
          rules={[
            {
              validator: (_, value: number | undefined) => {
                if (input.salaryNegotiable) {
                  return Promise.resolve();
                }
                return value ? Promise.resolve() : Promise.reject(new Error('请选择薪资薪数'));
              },
            },
          ]}
        >
          <Select
            disabled={input.salaryNegotiable}
            options={enterpriseJobSalaryMonthsOptions.map((value) => ({
              label: `${value}薪`,
              value,
            }))}
            placeholder="选择薪数"
          />
        </Form.Item>
      </Col>
    </Row>
  );
}
