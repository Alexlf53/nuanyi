# MP-C03-C04-EXPECTATION-ADDRESS-MAINTENANCE-01

日期：2026-07-10

## 任务

小程序补求职期望和唯一住址管理页面/分段保存，保存后能从 API 读回，支撑简历完善演示。

## 改动范围

1. `apps/mp/src/adapters/job-expectation-store.ts`
   - 移除默认三条本地期望样例，空数据时允许新增第一条。
   - 新增当前期望 id 的最小本地记录，用于 API DTO 暂未带当前标记时保持页面当前项。
   - 新增/编辑/删除/设当前成功后严格重新读取 `/api/v1/miniapp/job-expectations`。
   - 保存类动作失败时不再写入本地成功状态。
2. `apps/mp/src/adapters/address-adapter.ts`
   - 住址保存成功后严格重新读取 `/api/v1/miniapp/address`。
   - 保存失败时不再写入本地成功状态。
3. `apps/mp/src/adapters/miniapp-preference-api.ts`
   - 求职期望删除使用 `DELETE` 方法类型，不再做类型绕法。
4. `apps/mp/src/pages/profile/address.vue`
   - 住址页面文案改为“唯一住址 + 保存后读回”口径。
   - 地址输入改为“省市区和详细地址”，继续保留经纬度字段，不接地图 SDK。

## 验证

1. `pnpm --filter @nuanyi/mp typecheck`：通过。
2. `pnpm --filter @nuanyi/mp build`：通过；Sass legacy JS API 为既有 deprecation warning。
3. `git diff --check`：通过。

## Git 状态

分支：`feat/mp-expectation-address-maintenance`

提交：待提交。

## 风险和未完成

1. 求职期望 API DTO 当前只有 `expectationId/title/cities/salaryExpectation/industries`，未提供独立求职状态、薪资模式字段；本轮只用现有等价字段收口。
2. 唯一住址 API 当前按完整地址文本和经纬度保存，未拆省市区结构化字段；页面用一个地址文本承载省市区和详细地址。
3. 本轮未启动本地 dev server；已完成 typecheck 和 H5 build，未做页面热验收重启。
