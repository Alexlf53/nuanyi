import { Inject, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../../foundation/database/prisma.service';

export interface TalentKeywordSearchInput {
  workYears: string[]; education: string[]; schools: string[]; majors: string[];
  disabilityTypes: string[]; disabilityLevels: string[]; skills: string[]; companies: string[];
  salaryMin?: number; salaryMax?: number; sort: 'match' | 'updated_at'; page: number; pageSize: number;
}

@Injectable()
export class TalentKeywordSearchRepository {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async search(input: TalentKeywordSearchInput) {
    const conditions = [
      jsonAny('basicInfo', 'workYears', input.workYears), jsonAny('basicInfo', 'highestEducation', input.education),
      nestedAny('experienceSummary', 'educationExperiences', 'school', input.schools), nestedAny('experienceSummary', 'educationExperiences', 'major', input.majors),
      jsonAny('disabilityInfo', 'disabilityType', input.disabilityTypes), jsonAny('disabilityInfo', 'disabilityLevel', input.disabilityLevels),
      arrayAny('experienceSummary', 'skills', input.skills), nestedAny('experienceSummary', 'workExperiences', 'company', input.companies),
    ].filter((condition): condition is Prisma.Sql => condition !== null);
    const salary = input.salaryMin === undefined || input.salaryMax === undefined ? null : Prisma.sql`EXISTS (SELECT 1 FROM jsonb_array_elements(COALESCE(cp.resume->'jobExpectations', '[]'::jsonb)) item WHERE regexp_replace(COALESCE(item->>'salaryExpectation', ''), '[^0-9-]', '', 'g') ~ '^[0-9]+-[0-9]+$' AND split_part(regexp_replace(item->>'salaryExpectation', '[^0-9-]', '', 'g'), '-', 1)::numeric <= ${input.salaryMax} AND split_part(regexp_replace(item->>'salaryExpectation', '[^0-9-]', '', 'g'), '-', 2)::numeric >= ${input.salaryMin})`;
    if (salary) conditions.push(salary);
    const where = conditions.length ? Prisma.sql`WHERE ${Prisma.join(conditions, ' AND ')}` : Prisma.empty;
    const score = conditions.length ? Prisma.sql`${conditions.map((condition) => Prisma.sql`CASE WHEN ${condition} THEN 1 ELSE 0 END`).reduce((left, right) => Prisma.sql`${left} + ${right}`)}` : Prisma.sql`0`;
    const order = input.sort === 'updated_at' ? Prisma.sql`cp."updatedAt" DESC, cp."userId" ASC` : Prisma.sql`match_score DESC, cp."updatedAt" DESC, cp."userId" ASC`;
    const [rows, count] = await Promise.all([
      this.prisma.$queryRaw<Array<{ userId: string; resume: unknown; personalAdvantage: string | null; updatedAt: Date; match_score: number }>>(Prisma.sql`SELECT cp."userId" AS "userId", cp.resume, cp."personalAdvantage" AS "personalAdvantage", cp."updatedAt" AS "updatedAt", ${score} AS match_score FROM candidate_profiles cp ${where} ORDER BY ${order} OFFSET ${(input.page - 1) * input.pageSize} LIMIT ${input.pageSize}`),
      this.prisma.$queryRaw<Array<{ total: bigint }>>(Prisma.sql`SELECT COUNT(*)::bigint AS total FROM candidate_profiles cp ${where}`),
    ]);
    return { rows, total: Number(count[0]?.total ?? 0) };
  }
}

function jsonAny(section: string, field: string, values: string[]) { return values.length ? Prisma.sql`cp.resume->${section}->>${field} IN (${Prisma.join(values)})` : null; }
function arrayAny(section: string, field: string, values: string[]) { return values.length ? Prisma.sql`EXISTS (SELECT 1 FROM jsonb_array_elements_text(COALESCE(cp.resume->${section}->${field}, '[]'::jsonb)) item WHERE item IN (${Prisma.join(values)}))` : null; }
function nestedAny(section: string, array: string, field: string, values: string[]) { return values.length ? Prisma.sql`EXISTS (SELECT 1 FROM jsonb_array_elements(COALESCE(cp.resume->${section}->${array}, '[]'::jsonb)) item WHERE item->>${field} IN (${Prisma.join(values)}))` : null; }
