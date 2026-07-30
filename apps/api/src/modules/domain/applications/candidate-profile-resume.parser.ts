import { BadRequestException } from '@nestjs/common';
import { Prisma } from '@prisma/client';

import type { ResumeRecord } from './resume-lead.contracts';

export function parseCandidateProfileResume(value: Prisma.JsonValue, personalAdvantage: string | null): ResumeRecord {
  if (!isResumeRecord(value)) {
    throw new BadRequestException('候选人简历数据无效');
  }

  value.personalAdvantage = personalAdvantage ?? undefined;
  return value;
}

function isResumeRecord(value: unknown): value is ResumeRecord {
  if (!isObject(value) || !isString(value.resumeId) || !isString(value.userId) || !isObject(value.basicInfo)
    || !isObject(value.disabilityInfo) || !isArray(value.jobExpectations) || !isObject(value.experienceSummary)
    || !isArray(value.accessibilityTags) || !isArray(value.attachments) || !isNumber(value.completenessScore)
    || !isArray(value.missingRequiredFields) || !isString(value.updatedAt)) {
    return false;
  }

  const { experienceSummary } = value;
  return isStringArray(value.accessibilityTags) && isStringArray(value.missingRequiredFields)
    && isStringArray(experienceSummary.skills) && isArray(experienceSummary.educationExperiences)
    && isArray(experienceSummary.workExperiences) && value.jobExpectations.every((item) => isObject(item) && isString(item.expectationId) && isString(item.title) && isStringArray(item.cities))
    && value.attachments.every((item) => isObject(item) && isString(item.attachmentId) && isString(item.fileName) && isString(item.fileType) && isNumber(item.fileSize) && isString(item.uploadedAt));
}

function isObject(value: unknown): value is Prisma.JsonObject {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function isArray(value: unknown): value is Prisma.JsonArray {
  return Array.isArray(value);
}

function isString(value: unknown): value is string {
  return typeof value === 'string';
}

function isNumber(value: unknown): value is number {
  return typeof value === 'number';
}

function isStringArray(value: unknown): value is string[] {
  return isArray(value) && value.every((item) => typeof item === 'string');
}
