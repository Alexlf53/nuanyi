import { BadRequestException, Inject, Injectable } from '@nestjs/common';
import {
  EnterpriseTalentKeywordSearchQueryDto,
  EnterpriseTalentKeywordSearchResponseDto,
} from '@nuanyi/shared-kernel';
import { TalentKeywordSearchRepository } from './talent-keyword-search.repository';

@Injectable()
export class TalentKeywordSearchApplicationService {
  constructor(
    @Inject(TalentKeywordSearchRepository)
    private readonly repository: TalentKeywordSearchRepository,
  ) {}

  async search(query: EnterpriseTalentKeywordSearchQueryDto): Promise<EnterpriseTalentKeywordSearchResponseDto> {
    const page = parsePage(query.page);
    const pageSize = parsePageSize(query.pageSize);
    const salaryMin = parseSalary(query.salaryMin);
    const salaryMax = parseSalary(query.salaryMax);

    if (
      salaryMin === undefined !== (salaryMax === undefined) ||
      (salaryMin !== undefined && salaryMax !== undefined && salaryMin > salaryMax)
    ) {
      throw new BadRequestException('期望薪资区间无效');
    }

    const result = await this.repository.search({
      workYears: strings(query.workYears),
      education: strings(query.education),
      schools: strings(query.schools),
      majors: strings(query.majors),
      disabilityTypes: strings(query.disabilityTypes),
      disabilityLevels: strings(query.disabilityLevels),
      skills: strings(query.skills),
      companies: strings(query.companies),
      salaryMin,
      salaryMax,
      sort: query.sort === 'updated_at' ? 'updated_at' : 'match',
      page,
      pageSize,
    });

    return {
      items: result.rows.map((row) => {
        const resume = row.resume as {
          basicInfo?: {
            name?: string;
            highestEducation?: string;
            workYears?: string;
          };
          jobExpectations?: Array<{ salaryExpectation?: string }>;
        };

        return {
          candidateId: row.userId,
          candidateName: resume.basicInfo?.name,
          highestEducation: resume.basicInfo?.highestEducation,
          workYears: resume.basicInfo?.workYears,
          expectedSalary: resume.jobExpectations?.[0]?.salaryExpectation,
          matchScore: row.match_score,
          updatedAt: row.updatedAt.toISOString(),
        };
      }),
      pagination: {
        page,
        pageSize,
        totalItems: result.total,
        totalPages: Math.ceil(result.total / pageSize),
      },
    };
  }
}

function strings(value: string[] | string | undefined) {
  const values = Array.isArray(value) ? value : value ? [value] : [];
  return [...new Set(values.map((item) => item.trim()).filter(Boolean))];
}

function parsePage(value: number | string | undefined) {
  const page = value === undefined ? 1 : Number(value);

  if (!Number.isInteger(page) || page < 1) {
    throw new BadRequestException('page 无效');
  }

  return page;
}

function parsePageSize(value: number | string | undefined) {
  const pageSize = value === undefined ? 20 : Number(value);

  if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 100) {
    throw new BadRequestException('pageSize 无效');
  }

  return pageSize;
}

function parseSalary(value: number | string | undefined) {
  if (value === undefined) {
    return undefined;
  }

  const salary = Number(value);

  if (!Number.isFinite(salary) || salary < 0) {
    throw new BadRequestException('期望薪资无效');
  }

  return salary;
}
