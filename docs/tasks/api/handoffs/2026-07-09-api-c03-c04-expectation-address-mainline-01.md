# API C03/C04 求职期望与唯一住址主线

- 日期：2026-07-09
- 负责人：小习
- 任务：`API-C03-C04-EXPECTATION-ADDRESS-MAINLINE-01`

## 本轮改动

1. 复用 miniapp resume current 主线，补期望管理能力：
   - `GET /api/v1/miniapp/job-expectations`
   - `POST /api/v1/miniapp/job-expectations`
   - `PUT /api/v1/miniapp/job-expectations/:expectationId`
   - `DELETE /api/v1/miniapp/job-expectations/:expectationId`
   - `POST /api/v1/miniapp/job-expectations/:expectationId/current`
2. 复用同一条 resume current 主线，补唯一住址：
   - `GET /api/v1/miniapp/address`
   - `PUT /api/v1/miniapp/address`
3. 规则按最小运行态实现：
   - 最多 3 条期望
   - 始终 1 条 current（列表第一条）
   - 删除 current 时剩余第一条自动 current
   - 不允许删到 0 条
4. 期望保存/删除/设当前、住址保存写 in-process audit-log envelope。

## 本轮边界

1. 没接地图、地理编码、定位授权。
2. 没做独立 Prisma 表，当前仍沿 miniapp resume/dev repository 主线。
3. 没额外补 HTTP error shape 专包。

## 验证

1. `pnpm --filter @nuanyi/api exec tsx test/miniapp-expectation-address-contract.test.ts`
2. `pnpm --filter @nuanyi/api typecheck`
3. `pnpm --filter @nuanyi/api build`
4. `git diff --check`

## 风险

1. 当前 `job-expectations` / `address` 路由是复用现有 miniapp resume controller 的薄封装，后续若前端主线继续扩字段，可再独立 controller。
2. 当前住址存在 resume current 上，不是独立表。
