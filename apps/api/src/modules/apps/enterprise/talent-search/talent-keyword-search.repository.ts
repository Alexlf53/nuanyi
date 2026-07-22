import { Inject, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../../foundation/database/prisma.service';

export interface TalentKeywordSearchInput {
  workYears: string[];
  education: string[];
  schools: string[];
  majors: string[];
  disabilityTypes: string[];
  disabilityLevels: string[];
  skills: string[];
  companies: string[];
  salaryMin?: number;
  salaryMax?: number;
  sort: 'match' | 'updated_at';
  page: number;
  pageSize: number;
}

@Injectable()
export class TalentKeywordSearchRepository {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async search(input: TalentKeywordSearchInput) {
    const groups: SearchGroup[] = [
      jsonGroup('basicInfo', 'workYears', input.workYears),
      jsonGroup('basicInfo', 'highestEducation', input.education),
      nestedGroup('experienceSummary', 'educationExperiences', 'school', input.schools),
      nestedGroup('experienceSummary', 'educationExperiences', 'major', input.majors),
      jsonGroup('disabilityInfo', 'disabilityType', input.disabilityTypes),
      jsonGroup('disabilityInfo', 'disabilityLevel', input.disabilityLevels),
      arrayGroup('experienceSummary', 'skills', input.skills),
      nestedGroup('experienceSummary', 'workExperiences', 'company', input.companies),
    ].filter((group): group is SearchGroup => group !== null);

    const salary = salaryGroup(input.salaryMin, input.salaryMax);
    if (salary) {
      groups.push(salary);
    }

    const filters = groups.map((group) => group.filter);
    const where = filters.length
      ? Prisma.sql`WHERE ${Prisma.join(filters, ' AND ')}`
      : Prisma.empty;
    const score = buildMatchScore(groups.flatMap((group) => group.atoms));
    const order =
      input.sort === 'updated_at'
        ? Prisma.sql`cp."updatedAt" DESC, cp."userId" ASC`
        : Prisma.sql`match_score DESC, cp."updatedAt" DESC, cp."userId" ASC`;

    const [rows, count] = await Promise.all([
      this.prisma.$queryRaw<Array<{ userId: string; resume: unknown; updatedAt: Date; match_score: number }>>(
        Prisma.sql`
          SELECT
            cp."userId" AS "userId",
            cp.resume,
            cp."updatedAt" AS "updatedAt",
            ${score} AS match_score
          FROM candidate_profiles cp
          ${where}
          ORDER BY ${order}
          OFFSET ${(input.page - 1) * input.pageSize}
          LIMIT ${input.pageSize}
        `,
      ),
      this.prisma.$queryRaw<Array<{ total: bigint }>>(
        Prisma.sql`SELECT COUNT(*)::bigint AS total FROM candidate_profiles cp ${where}`,
      ),
    ]);
    return { rows, total: Number(count[0]?.total ?? 0) };
  }
}

interface SearchGroup {
  filter: Prisma.Sql;
  atoms: Prisma.Sql[];
}

function buildMatchScore(atoms: Prisma.Sql[]) {
  if (!atoms.length) {
    return Prisma.sql`0`;
  }

  return Prisma.join(
    atoms.map((atom) => Prisma.sql`CASE WHEN ${atom} THEN 1 ELSE 0 END`),
    ' + ',
  );
}

function jsonGroup(section: string, field: string, values: string[]): SearchGroup | null {
  if (!values.length) {
    return null;
  }

  const atoms = values.map((value) => Prisma.sql`cp.resume->${section}->>${field} = ${value}`);
  return { filter: Prisma.sql`(${Prisma.join(atoms, ' OR ')})`, atoms };
}

function arrayGroup(section: string, field: string, values: string[]): SearchGroup | null {
  if (!values.length) {
    return null;
  }

  const atoms = values.map((value) => Prisma.sql`COALESCE(cp.resume->${section}->${field}, '[]'::jsonb) ? ${value}`);
  return { filter: Prisma.sql`(${Prisma.join(atoms, ' OR ')})`, atoms };
}

function nestedGroup(section: string, array: string, field: string, values: string[]): SearchGroup | null {
  if (!values.length) {
    return null;
  }

  const atoms = values.map(
    (value) => Prisma.sql`
      EXISTS (
        SELECT 1
        FROM jsonb_array_elements(COALESCE(cp.resume->${section}->${array}, '[]'::jsonb)) item
        WHERE item->>${field} = ${value}
      )
    `,
  );
  return { filter: Prisma.sql`(${Prisma.join(atoms, ' OR ')})`, atoms };
}

function salaryGroup(min: number | undefined, max: number | undefined): SearchGroup | null {
  if (min === undefined || max === undefined) {
    return null;
  }

  const overlap = Prisma.sql`
    EXISTS (
      SELECT 1
      FROM jsonb_array_elements(COALESCE(cp.resume->'jobExpectations', '[]'::jsonb)) item
      WHERE regexp_replace(COALESCE(item->>'salaryExpectation', ''), '[^0-9-]', '', 'g') ~ '^[0-9]+-[0-9]+$'
        AND split_part(regexp_replace(item->>'salaryExpectation', '[^0-9-]', '', 'g'), '-', 1)::numeric <= ${max}
        AND split_part(regexp_replace(item->>'salaryExpectation', '[^0-9-]', '', 'g'), '-', 2)::numeric >= ${min}
    )
  `;
  return { filter: overlap, atoms: [overlap] };
}
