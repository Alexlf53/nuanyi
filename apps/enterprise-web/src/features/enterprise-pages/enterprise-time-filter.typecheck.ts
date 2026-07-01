import {
  ENTERPRISE_DATE_PLACEHOLDER,
  ENTERPRISE_TIME_FILTER_CLASS_NAME,
  ENTERPRISE_TIME_FILTER_FIELD_MAX_WIDTH,
  ENTERPRISE_TIME_FILTER_FIELD_STYLE,
  ENTERPRISE_TIME_RANGE_PLACEHOLDER,
} from './filters/enterprise-time-filter';

if (ENTERPRISE_TIME_RANGE_PLACEHOLDER[0] !== '开始时间' || ENTERPRISE_TIME_RANGE_PLACEHOLDER[1] !== '结束时间') {
  throw new Error('Enterprise RangePicker placeholder must stay unified to 开始时间 / 结束时间.');
}

if (ENTERPRISE_DATE_PLACEHOLDER !== '请选择时间') {
  throw new Error('Enterprise DatePicker placeholder must stay unified to 请选择时间.');
}

if (ENTERPRISE_TIME_FILTER_FIELD_MAX_WIDTH < 260 || ENTERPRISE_TIME_FILTER_FIELD_MAX_WIDTH > 320) {
  throw new Error('Enterprise time filter field width must stay within the 260-320px standard range.');
}

if (ENTERPRISE_TIME_FILTER_FIELD_STYLE.maxWidth !== ENTERPRISE_TIME_FILTER_FIELD_MAX_WIDTH) {
  throw new Error('Enterprise time filter field style must stay aligned with the shared max width constant.');
}

if (ENTERPRISE_TIME_FILTER_FIELD_STYLE.width !== '100%') {
  throw new Error('Enterprise time filter field style must stretch to the available form column width.');
}

if (ENTERPRISE_TIME_FILTER_CLASS_NAME !== 'enterprise-time-filter') {
  throw new Error('Enterprise time filter class name must stay stable for shared styling hooks.');
}
