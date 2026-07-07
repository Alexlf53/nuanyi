import { Checkbox, Col, Form, InputNumber, Row, Select } from 'antd';

import { enterpriseJobSalaryMonthsOptions } from './job-management-adapter';

export function JobSalaryRangeFields(input: {
  salaryNegotiable: boolean | undefined;
  validateSalaryValue: (label: string, value: number | undefined) => Promise<void>;
  validateSalaryRangeMax: (value: number | undefined) => Promise<void>;
}) {
  return (
    <>
      <Form.Item name="salaryNegotiable" valuePropName="checked" style={{ marginBottom: 4 }}>
        <Checkbox>薪资面议</Checkbox>
      </Form.Item>
      <Row gutter={16} align="top">
        <Col xs={24} md={8}>
          <Form.Item
            label="薪资范围"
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
        <Col xs={24} md={8}>
          <Form.Item
            label=" "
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
        <Col xs={24} md={8}>
          <Form.Item
            label=" "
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
    </>
  );
}
