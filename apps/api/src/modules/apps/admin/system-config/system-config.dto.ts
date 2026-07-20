import { BadRequestException } from '@nestjs/common';
import {
  getSystemConfigDefinition,
  SystemConfigKey,
  SystemConfigValueType,
  SystemConfigWriteDto,
} from '@nuanyi/shared-kernel';

export interface AdminSystemConfigListQueryDto {
  page?: string;
  pageSize?: string;
  module?: string;
}

export function parseSystemConfigWriteDto(
  key: string,
  body: unknown,
): SystemConfigWriteDto {
  if (!Object.values(SystemConfigKey).includes(key as SystemConfigKey)) {
    throw new BadRequestException({
      success: false,
      error: { code: 'ADMIN_SYSTEM_CONFIG_INVALID_KEY', message: '系统配置项不存在' },
    });
  }
  if (!isRecord(body)) {
    throwInvalidValue();
  }

  const configKey = key as SystemConfigKey;
  const definition = getSystemConfigDefinition(configKey);
  const value = normalizeValue(definition, body.value);
  const expectedUpdatedAt = optionalString(body.expectedUpdatedAt);
  const reason = optionalString(body.reason);

  return {
    key: configKey,
    value,
    ...(expectedUpdatedAt ? { expectedUpdatedAt } : {}),
    ...(reason ? { reason } : {}),
  } as SystemConfigWriteDto;
}

function normalizeValue(
  definition: ReturnType<typeof getSystemConfigDefinition>,
  value: unknown,
) {
  if (definition.valueType === SystemConfigValueType.String) {
    if (typeof value !== 'string' || !value.trim() || value.trim().length > (definition.constraints?.maxLength ?? Infinity)) {
      throwInvalidValue();
    }
    if (definition.constraints?.format === 'phone' && !/^[0-9+()\-\s]{3,32}$/.test(value.trim())) {
      throwInvalidValue();
    }
    return value.trim();
  }

  if (definition.valueType === SystemConfigValueType.Integer) {
    if (
      typeof value !== 'number' ||
      !Number.isInteger(value) ||
      (definition.constraints?.min !== undefined && value < definition.constraints.min) ||
      (definition.constraints?.max !== undefined && value > definition.constraints.max)
    ) {
      throwInvalidValue();
    }
    return value;
  }

  throwInvalidValue();
}

function optionalString(value: unknown) {
  if (value === undefined) return undefined;
  if (typeof value !== 'string' || value.trim().length > 100) throwInvalidValue();
  return value.trim() || undefined;
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function throwInvalidValue(): never {
  throw new BadRequestException({
    success: false,
    error: { code: 'ADMIN_SYSTEM_CONFIG_INVALID_VALUE', message: '系统配置值不合法' },
  });
}
