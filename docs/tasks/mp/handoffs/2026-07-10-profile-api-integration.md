# MP-C03-C04-PROFILE-API-INTEGRATION-01

日期：2026-07-10

## 任务

小程序求职期望和唯一住址改接稳定 profile API，完成保存后读回联调收口。

## 改动范围

1. `apps/mp/src/adapters/miniapp-preference-api.ts`
   - 新增当前求职期望 profile API：
     - `GET /api/v1/miniapp/profile/job-expectation`
     - `PUT /api/v1/miniapp/profile/job-expectation`
   - 唯一住址读写切到稳定 profile API：
     - `GET /api/v1/miniapp/profile/address`
     - `PUT /api/v1/miniapp/profile/address`
   - 保留旧 `job-expectations` 列表/增删改接口，供现有列表页继续维护多条期望。
2. `apps/mp/src/adapters/job-expectation-store.ts`
   - 当前期望读回优先读取 profile API。
   - 当前期望保存、设当前、删除当前前切换当前项，均走 profile API 后重新读回。
   - 旧列表接口只用于保留多条期望的新增、编辑、删除能力；旧列表读取失败时不阻断当前 profile 期望展示。

## 验证

1. `pnpm --filter @nuanyi/mp typecheck`：通过。
2. `pnpm --filter @nuanyi/mp build`：通过；Sass legacy JS API 为既有 deprecation warning。
3. `git diff --check`：通过。

## Git 状态

分支：`feat/mp-profile-api-integration`

提交：待提交。

## 风险和未完成

1. 求职期望 profile API 仍沿用 `ResumeJobExpectationDto`，暂无独立求职状态、薪资模式字段；小程序继续使用现有等价字段展示。
2. 多条期望列表 CRUD 仍依赖旧 `/api/v1/miniapp/job-expectations`；本轮只把当前期望主入口切到 profile API。
3. 本轮未启动本地 dev server；已完成 typecheck 和 H5 build，未做页面热验收重启。
