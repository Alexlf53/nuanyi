import {
  getSystemConfigDefinition,
  SystemConfigKey,
  SystemConfigModule,
  SystemConfigReadDto,
  SystemConfigScope,
  SystemConfigValueDisplayMode,
  SystemConfigValueType,
  SystemConfigWriteDto,
  systemConfigDefinitions,
} from '../src';

const phoneWrite: SystemConfigWriteDto = {
  key: SystemConfigKey.CustomerServicePhone,
  value: '400-123-4567',
  reason: '更新客服热线',
};

const reminderWrite: SystemConfigWriteDto = {
  key: SystemConfigKey.ApplicationFeedbackReminderDays,
  value: 2,
};

const readItem: SystemConfigReadDto = {
  key: SystemConfigKey.CustomerServicePhone,
  module: SystemConfigModule.CustomerService,
  scope: SystemConfigScope.Global,
  valueType: SystemConfigValueType.String,
  displayMode: SystemConfigValueDisplayMode.Public,
  displayValue: '400-123-4567',
  isMasked: false,
  updatedAt: '2026-07-20T00:00:00.000Z',
  updatedByAccountId: 'admin-1',
};

const phoneDefinition = getSystemConfigDefinition(SystemConfigKey.CustomerServicePhone);
const reminderDefinition = systemConfigDefinitions[SystemConfigKey.ApplicationFeedbackReminderDays];

const phoneModule: SystemConfigModule.CustomerService = phoneDefinition.module;
const reminderDefault: 2 = reminderDefinition.defaultValue;

// @ts-expect-error threshold configuration accepts an integer, not a string.
const invalidReminderWrite: SystemConfigWriteDto = {
  key: SystemConfigKey.ApplicationFeedbackReminderDays,
  value: 'two',
};

void phoneWrite;
void reminderWrite;
void readItem;
void phoneModule;
void reminderDefault;
void invalidReminderWrite;
