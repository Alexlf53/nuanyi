import assert from 'node:assert/strict';
import { createJobPrismaData, mapPrismaJobRowToJobPostingRecord } from '../src/modules/domain/jobs/job-posting.prisma-mapper';
import { JobStatus } from '@nuanyi/shared-kernel';
import type { JobPostingRecord } from '../src/modules/domain/jobs/job-posting.contracts';

function main() {
  const now = new Date('2026-07-22T08:00:00.000Z');
  const job: JobPostingRecord = {
    jobId: 'job-coordinate-system-contract',
    jobGroupId: 'job-group-coordinate-system-contract',
    companyId: 'company-coordinate-system-contract',
    companyName: '坐标系统合同企业',
    publisherAccountId: 'enterprise-coordinate-system-contract',
    title: '坐标系统合同职位',
    salaryMode: 'range',
    salaryRange: { min: 5000, max: 7000, months: 12 },
    salaryMin: 5000,
    salaryMax: 7000,
    salaryMonths: 12,
    headcount: 1,
    experienceRequirement: '不限',
    educationRequirement: '不限',
    tags: [],
    accessibilityTags: [],
    description: '测试职位',
    workTime: '09:00-18:00',
    benefits: [],
    province: '浙江省',
    city: '杭州市',
    district: '西湖区',
    address: '文三路 90 号',
    latitude: 30.222222,
    longitude: 120.111111,
    coordinateSystem: 'BD-09',
    status: JobStatus.Published,
    rejectReason: null,
    createdAt: now.toISOString(),
    updatedAt: now.toISOString(),
    latestUpdatedAt: now.toISOString(),
    submittedAt: now.toISOString(),
    reviewedAt: now.toISOString(),
    publishedAt: now.toISOString(),
    offlineAt: undefined,
  };
  const createData = createJobPrismaData(job);

  assert.throws(
    () =>
      mapPrismaJobRowToJobPostingRecord({
        ...createData,
        id: job.jobId,
        coordinateSystem: 'WGS-84',
        latitude: 30.222222,
        longitude: 120.111111,
        createdAt: now,
        updatedAt: now,
        submittedAt: now,
        reviewedAt: now,
        publishedAt: now,
        offlineAt: null,
        deletedAt: null,
        archivedAt: null,
      }),
    /坐标系统/,
  );
}

try {
  main();
  console.log('job posting coordinate system contract passed');
} catch (error) {
  console.error(error);
  process.exitCode = 1;
}
