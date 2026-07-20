import { BadRequestException } from '@nestjs/common';
import {
  RiskAction,
  RiskDispositionConclusion,
  RiskLevel,
  RiskObjectType,
  RiskRuleDto,
  RiskScenario,
  RiskStatus,
} from '@nuanyi/shared-kernel';

export type CreateAdminRiskRuleDto = Omit<
  RiskRuleDto,
  'ruleId' | 'enabled' | 'createdAt' | 'updatedAt'
>;
export type UpdateAdminRiskRuleDto = Omit<
  RiskRuleDto,
  'ruleId' | 'code' | 'enabled' | 'createdAt' | 'updatedAt'
>;
export interface RiskEventDispositionDto {
  status: RiskStatus;
  conclusion?: RiskDispositionConclusion;
  action?: RiskAction;
  note?: string;
}

export function parseCreateAdminRiskRuleDto(body: unknown): CreateAdminRiskRuleDto {
  if (!isRecord(body)) throwInvalidRuleRequest();

  const code = readRequiredString(body.code);
  const name = readRequiredString(body.name);
  const config = parseRuleConfig(body);

  return { code, name, ...config };
}

export function parseUpdateAdminRiskRuleDto(body: unknown): UpdateAdminRiskRuleDto {
  if (!isRecord(body)) throwInvalidRuleRequest();

  const name = readRequiredString(body.name);
  const config = parseRuleConfig(body);

  return { name, ...config };
}

export function parseRiskRuleEnabledDto(body: unknown): boolean {
  if (!isRecord(body) || typeof body.enabled !== 'boolean') throwInvalidRuleRequest();
  return body.enabled;
}

export function parseRiskEventDispositionDto(body: unknown): RiskEventDispositionDto {
  if (
    !isRecord(body) ||
    !isEnumValue(RiskStatus, body.status) ||
    (body.conclusion !== undefined && !isEnumValue(RiskDispositionConclusion, body.conclusion)) ||
    (body.action !== undefined && !isEnumValue(RiskAction, body.action)) ||
    (body.note !== undefined && typeof body.note !== 'string')
  ) {
    throwInvalidDispositionRequest();
  }

  return {
    status: body.status,
    ...(body.conclusion !== undefined ? { conclusion: body.conclusion } : {}),
    ...(body.action !== undefined ? { action: body.action } : {}),
    ...(body.note !== undefined ? { note: body.note.trim() } : {}),
  };
}

function parseRuleConfig(body: Record<string, unknown>) {
  if (
    !isEnumValue(RiskObjectType, body.objectType) ||
    !isEnumValue(RiskScenario, body.scenario) ||
    !isEnumValue(RiskLevel, body.level) ||
    (body.action !== undefined && !isEnumValue(RiskAction, body.action))
  ) {
    throwInvalidRuleRequest();
  }

  return {
    objectType: body.objectType,
    scenario: body.scenario,
    level: body.level,
    ...(body.action !== undefined ? { action: body.action } : {}),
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
  if (typeof value !== 'string' || !value.trim()) throwInvalidRuleRequest();
  return value.trim();
}

function throwInvalidRuleRequest(): never {
  throw new BadRequestException({
    success: false,
    error: {
      code: 'ADMIN_RISK_RULE_INVALID_REQUEST',
      message: '风险规则请求参数不合法',
    },
  });
}

function throwInvalidDispositionRequest(): never {
  throw new BadRequestException({
    success: false,
    error: {
      code: 'ADMIN_RISK_DISPOSITION_INVALID_REQUEST',
      message: '风险处置请求参数不合法',
    },
  });
}
