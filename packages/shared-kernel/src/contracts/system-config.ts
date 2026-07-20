export enum SystemConfigKey {
  CustomerServicePhone = 'customer_service.phone',
  CustomerServiceHours = 'customer_service.hours',
  ApplicationFeedbackReminderDays = 'application.feedback_reminder_days',
}

export enum SystemConfigModule {
  CustomerService = 'customer_service',
  Application = 'application',
}

export enum SystemConfigScope {
  Global = 'global',
}

export enum SystemConfigValueType {
  String = 'string',
  Integer = 'integer',
  Boolean = 'boolean',
  Json = 'json',
}

export enum SystemConfigValueDisplayMode {
  Public = 'public',
  Masked = 'masked',
  Secret = 'secret',
}

export interface SystemConfigValueByKey {
  [SystemConfigKey.CustomerServicePhone]: string;
  [SystemConfigKey.CustomerServiceHours]: string;
  [SystemConfigKey.ApplicationFeedbackReminderDays]: number;
}

type SystemConfigModuleByKey = {
  [SystemConfigKey.CustomerServicePhone]: SystemConfigModule.CustomerService;
  [SystemConfigKey.CustomerServiceHours]: SystemConfigModule.CustomerService;
  [SystemConfigKey.ApplicationFeedbackReminderDays]: SystemConfigModule.Application;
};

type SystemConfigValueTypeByKey = {
  [SystemConfigKey.CustomerServicePhone]: SystemConfigValueType.String;
  [SystemConfigKey.CustomerServiceHours]: SystemConfigValueType.String;
  [SystemConfigKey.ApplicationFeedbackReminderDays]: SystemConfigValueType.Integer;
};

export interface SystemConfigDefinition<K extends SystemConfigKey = SystemConfigKey> {
  key: K;
  module: SystemConfigModuleByKey[K];
  scope: SystemConfigScope.Global;
  valueType: SystemConfigValueTypeByKey[K];
  displayMode: SystemConfigValueDisplayMode;
  label: string;
  description: string;
  defaultValue?: SystemConfigValueByKey[K];
  constraints?: {
    min?: number;
    max?: number;
    maxLength?: number;
    format?: 'phone';
  };
}

type SystemConfigDefinitionByKey = {
  [K in SystemConfigKey]: SystemConfigDefinition<K>;
};

export const systemConfigDefinitions = {
  [SystemConfigKey.CustomerServicePhone]: {
    key: SystemConfigKey.CustomerServicePhone,
    module: SystemConfigModule.CustomerService,
    scope: SystemConfigScope.Global,
    valueType: SystemConfigValueType.String,
    displayMode: SystemConfigValueDisplayMode.Public,
    label: '客服电话',
    description: '面向求职者和企业展示的客服热线。',
    constraints: { maxLength: 32, format: 'phone' },
  },
  [SystemConfigKey.CustomerServiceHours]: {
    key: SystemConfigKey.CustomerServiceHours,
    module: SystemConfigModule.CustomerService,
    scope: SystemConfigScope.Global,
    valueType: SystemConfigValueType.String,
    displayMode: SystemConfigValueDisplayMode.Public,
    label: '客服服务时间',
    description: '面向求职者和企业展示的客服服务时段。',
    constraints: { maxLength: 100 },
  },
  [SystemConfigKey.ApplicationFeedbackReminderDays]: {
    key: SystemConfigKey.ApplicationFeedbackReminderDays,
    module: SystemConfigModule.Application,
    scope: SystemConfigScope.Global,
    valueType: SystemConfigValueType.Integer,
    displayMode: SystemConfigValueDisplayMode.Public,
    label: '企业反馈提醒阈值',
    description: '已投递且企业已查看后，触发待反馈提醒的天数。',
    defaultValue: 2,
    constraints: { min: 1, max: 30 },
  },
} as const satisfies SystemConfigDefinitionByKey;

export type SystemConfigWriteDto = {
  [K in SystemConfigKey]: {
    key: K;
    value: SystemConfigValueByKey[K];
    expectedUpdatedAt?: string;
    reason?: string;
  };
}[SystemConfigKey];

export type SystemConfigReadDto = {
  [K in SystemConfigKey]: {
    key: K;
    module: SystemConfigDefinitionByKey[K]['module'];
    scope: SystemConfigDefinitionByKey[K]['scope'];
    valueType: SystemConfigDefinitionByKey[K]['valueType'];
    displayMode: SystemConfigDefinitionByKey[K]['displayMode'];
    displayValue: string;
    isMasked: boolean;
    updatedAt: string;
    updatedByAccountId?: string;
  };
}[SystemConfigKey];

export function getSystemConfigDefinition<K extends SystemConfigKey>(
  key: K,
): SystemConfigDefinitionByKey[K] {
  return systemConfigDefinitions[key];
}
