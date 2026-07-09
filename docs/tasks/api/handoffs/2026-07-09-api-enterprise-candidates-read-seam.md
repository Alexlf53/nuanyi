# API 企业人才搜索 read seam 首轮

日期：2026-07-09
分支：`feat/api-enterprise-candidates-read-seam-20260709`

## 任务目标

给企业端 `/candidates` 提供 P0 真实读接口，替代纯 mock：企业可按关键词查看候选人列表和简历详情；列表联系方式脱敏，详情不脱敏；附件简历只有真实 URL 才返回。

## 实际改动

1. shared-kernel
   - 新增：
     - `EnterpriseCandidateQueryDto`
     - `EnterpriseCandidateListItemDto`
     - `EnterpriseCandidateDetailDto`
2. domain
   - `ResumeLeadDomainService` 新增：
     - `listEnterpriseCandidates`
     - `getEnterpriseCandidate`
   - 直接复用现有 in-memory `ResumeRecord` 作为 P0 数据源，不做 Prisma 迁移
3. enterprise BFF
   - 新增：
     - `GET /api/v1/enterprise/candidates?keyword=...`
     - `GET /api/v1/enterprise/candidates/:candidateId`
4. DTO 口径
   - 列表：
     - `candidateId`
     - `candidateName`
     - `maskedMobile`
     - `city`
     - `highestEducation`
     - `workYears`
     - `expectedPosition`
     - `expectedCity`
     - `expectedSalary`
     - `certificationStatus`
     - `attachmentResumeName`
   - 详情：
     - 列表字段
     - `mobile`
     - `disabilityInfo`
     - `accessibilityTags`
     - `skills`
     - `educationSummary`
     - `workSummary`
     - `detailContactNote`
     - `attachmentResumeUrl`
5. 附件 URL
   - 只在现有 `resume.attachments[].downloadUrl` 有真值时返回
   - 不生成假 URL，不扩多附件/预览/删除

## Prisma 落点

1. 当前 P0 读链直接吃 `ResumeRecord`
2. 后续若接 Prisma，应优先在 `resumeSnapshot/resume` 真实读仓层补：
   - 企业人才搜索列表查询
   - 候选人详情查询
   - 附件 downloadUrl 真值透出

## 验证

- 已通过：
  - `pnpm --filter @nuanyi/api exec tsx test/enterprise-candidate-contract.test.ts`
  - `pnpm --filter @nuanyi/api typecheck`
  - `pnpm --filter @nuanyi/api build`
  - `git diff --check`
  - `curl http://127.0.0.1:3001/api/v1/health` 返回 `200`

## 风险

1. 当前是 P0 read seam，不包含 VIP、查看次数、收费、推荐排序。
2. 当前列表是内存/domain seam 去重候选人，不带复杂分页；企业端接入时不要假设已经有高级筛选或稳定总量分页。
