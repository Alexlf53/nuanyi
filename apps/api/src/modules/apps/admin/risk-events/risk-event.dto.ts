import { BadRequestException } from '@nestjs/common';
import {
  RiskAction,
  RiskLevel,
  RiskObjectType,
  RiskRecordDto,
  RiskScenario,
  RiskStatus,
} from '@nuanyi/shared-kernel';

export type CreateAdminRiskEventDto = Omit<
  RiskRecordDto,
  'riskId' | 'createdAt' | 'updatedAt'
>;

export function parseCreateAdminRiskEventDto(body: unknown): CreateAdminRiskEventDto {
  if (!isRecord(body)) {
    throwInvalidRiskEventRequest();
  }

  const objectId = readRequiredString(body.objectId);
  if (
    !isEnumValue(RiskObjectType, body.objectType) ||
    !isEnumValue(RiskScenario, body.scenario) ||
    !isEnumValue(RiskLevel, body.level) ||
    !isEnumValue(RiskStatus, body.status) ||
    (body.action !== undefined && !isEnumValue(RiskAction, body.action)) ||
    (body.reason !== undefined && typeof body.reason !== 'string')
  ) {
    throwInvalidRiskEventRequest();
  }

  return {
    objectType: body.objectType,
    objectId,
    scenario: body.scenario,
    level: body.level,
    status: body.status,
    ...(body.action !== undefined ? { action: body.action } : {}),
    ...(body.reason !== undefined ? { reason: body.reason } : {}),
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isEnumValue<T extends Record<string, string>>(
  values: T,
  value: unknown,
): value is T[keyof T] {
  return typeof value === 'string' && Object.values(values).includes(value);
}

function readRequiredString(value: unknown): string {
  if (typeof value !== 'string' || !value.trim()) {
    throwInvalidRiskEventRequest();
  }

  return value.trim();
}

function throwInvalidRiskEventRequest(): never {
  throw new BadRequestException({
    success: false,
    error: {
      code: 'ADMIN_RISK_EVENT_INVALID_REQUEST',
      message: '风险事件请求参数不合法',
    },
  });
}
