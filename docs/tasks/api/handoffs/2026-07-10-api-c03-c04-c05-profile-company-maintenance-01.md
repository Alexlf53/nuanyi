# API-C03-C04-C05-PROFILE-COMPANY-MAINTENANCE-01

## 任务

提供小程序求职期望、唯一住址和企业端企业信息维护的最小 API 读写接口，支撑演示时通过 API 保存和读回。

## 改动范围

1. 小程序新增 profile 口径接口：
   - `GET /api/v1/miniapp/profile/job-expectation`
   - `PUT /api/v1/miniapp/profile/job-expectation`
   - `GET /api/v1/miniapp/profile/address`
   - `PUT /api/v1/miniapp/profile/address`
2. 求职期望分段保存支持 `expectedPosition`、`expectedCities`、`expectedSalary`、`salaryMode`、`jobSeekingStatus`；未传字段沿用当前期望，不覆盖其他段。
3. 唯一住址保存支持 `province`、`city`、`district`、`detailAddress`、`longitude`、`latitude`，并继续兼容现有 `address` 字段。
4. 企业端新增公司资料维护接口：
   - `GET /api/v1/enterprise/company/profile`
   - `PUT /api/v1/enterprise/company/profile`
5. 企业资料保存复用现有 company onboarding domain；局部保存 merge 最新资料，保留行业、logo、证照等未传字段。
6. 新增 `profile-company-maintenance-contract.test.ts` 覆盖保存后读回、分段保存不覆盖其他段、缺必填错误。

## 验证

1. `pnpm exec tsx test/*profile*maintenance*.test.ts`（在 `apps/api` 目录执行，等价覆盖任务 glob）通过。
2. `pnpm --filter @nuanyi/api exec tsx test/profile-company-maintenance-contract.test.ts` 通过。
3. `pnpm --filter @nuanyi/api typecheck` 通过。
4. `pnpm --filter @nuanyi/api build` 通过。
5. `git diff --check` 通过。

## 风险和后续

1. `jobSeekingStatus` 目前沿用既有 job expectation 的 `industries[0]` 承载，后续如 shared-kernel 固化字段再提升契约。
2. 企业公司资料维护复用入驻资料读写，不新增独立公司资料 Prisma 表；本轮满足演示保存/读回。
3. 企业规模字段当前模型没有现成落点，本轮未新增迁移。
4. 本轮改 API controller/service/domain/DTO；如要运行态验收，需要重启 API 服务后测目标接口。

## Git

待提交：`feat: add profile and company maintenance APIs`
