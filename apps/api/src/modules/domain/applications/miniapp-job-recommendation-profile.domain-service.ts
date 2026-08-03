import { Inject, Injectable } from '@nestjs/common';
import { CandidateProfilePrismaRepository } from './candidate-profile.prisma-repository';
import { MiniappJobExpectationPrismaRepository } from './miniapp-job-expectation.prisma-repository';
import {
  normalizeAccessibilityTags,
  type PublicJobRecommendationProfile,
} from '../jobs/public-job-recommendation';
import administrativeDivisionsSource from '../../foundation/dictionaries/data/administrative-divisions.pca-code.json';
import { flattenAdministrativeDivisions } from '../../foundation/dictionaries/administrative-divisions';

const administrativeDivisions = flattenAdministrativeDivisions(administrativeDivisionsSource);
const provinceNameByDivisionName = new Map<string, string>();

for (const division of administrativeDivisions) {
  if (division.level === 1) {
    provinceNameByDivisionName.set(division.name, division.name);
    continue;
  }

  const provinceCode = division.level === 2
    ? division.parentCode
    : division.parentCode?.slice(0, 2);
  const province = provinceCode
    ? administrativeDivisions.find((candidate) => candidate.level === 1 && candidate.code === provinceCode)
    : undefined;

  if (province) {
    provinceNameByDivisionName.set(division.name, province.name);
  }
}

@Injectable()
export class MiniappJobRecommendationProfileDomainService {
  constructor(
    @Inject(MiniappJobExpectationPrismaRepository)
    private readonly expectations: MiniappJobExpectationPrismaRepository,
    @Inject(CandidateProfilePrismaRepository)
    private readonly candidateProfiles: CandidateProfilePrismaRepository,
  ) {}

  async getCurrent(scope: { userId: string }): Promise<PublicJobRecommendationProfile | null> {
    const [expectation, resume] = await Promise.all([
      this.expectations.getCurrent(scope.userId),
      this.candidateProfiles.get(scope.userId),
    ]);

    if (!expectation) {
      return null;
    }

    const expectedCities = [expectation.cityName.trim()].filter(Boolean);
    const expectedProvinces = await this.readExpectedProvinces(expectedCities);
    const [expectedJobCatalogLevel1Name, expectedJobCatalogLevel2Name, expectedJobCatalogLeafName] = expectation.jobCatalogPath;

    return {
      expectedJobCatalogLeafId: expectation.jobCatalogLeafId,
      expectedJobCatalogLevel1Name,
      expectedJobCatalogLevel2Name,
      expectedJobCatalogLeafName,
      expectedJobTitle: expectation.jobCatalogLeafName,
      expectedCities,
      expectedProvinces,
      highestEducation: resume?.basicInfo.highestEducation,
      workYears: resume?.basicInfo.workYears,
      accessibilityTags: normalizeAccessibilityTags(resume?.accessibilityTags),
    };
  }

  private async readExpectedProvinces(expectedCities: string[]) {
    return [...new Set(expectedCities
      .map((city) => provinceNameByDivisionName.get(city))
      .filter((province): province is string => Boolean(province)))];
  }
}
