# 2026-07-09 admin-interviews-admin-api-adapter-prefit-01

## 主题
平台端面试 admin API adapter 预接入。

## 本轮改动
- 将 `/interviews` 原本混在单文件里的本地 mock 逻辑拆成集中 adapter 层：`policy / client / mapper / fallback / facade`。
- 预留 admin interview 四类对接点：`list`、`detail`、`followup`、`result`，endpoint 常量集中在 adapter 内，不散到页面。
- 页面继续只消费 `interview-module-api.ts` 暴露的 view model facade，不直接读取 API DTO。
- 当 admin interview API 未开放、返回失败或本地库未就绪时，列表/详情/跟进/结果记录回退到本地 fallback，且不穿透企业端或小程序端接口。

## 关键文件
- `apps/admin-web/src/features/platform-pages/interviews/interview-module-api.ts`
- `apps/admin-web/src/features/platform-pages/interviews/interview-admin-policy.ts`
- `apps/admin-web/src/features/platform-pages/interviews/interview-admin-client.ts`
- `apps/admin-web/src/features/platform-pages/interviews/interview-admin-mapper.ts`
- `apps/admin-web/src/features/platform-pages/interviews/interview-admin-fallback.ts`
- `apps/admin-web/src/features/platform-pages/interviews/interview-admin-adapter.ts`
- `apps/admin-web/src/features/platform-pages/interviews/interviews-page.tsx`

## 真实 API 对接点
- 读：`list`、`detail`
- 写：`followup`、`result`
- 统一通过 `requestAdminJson` + admin session header 请求，后续若 API 命名调整，只改 adapter 常量和 mapper。

## fallback 保留点
- 当前主仓仍未见 admin/platform interview 专属聚合接口落地。
- fallback 继续承担本地列表/详情/跟进/结果记录演示，不伪造跨端动作成功。
- 后续 API 小习补完 admin interview aggregation seam 后，优先替换 endpoint 常量与 DTO mapper，不改页面消费层。

## 验证
- `pnpm --filter @nuanyi/admin-web lint`
- `pnpm --filter @nuanyi/admin-web typecheck`
- `pnpm --filter @nuanyi/admin-web build`
- `git diff --check`

## 风险
- 当前预置的 `/api/v1/admin/interviews*` 仅是平台侧集中 seam，若 API 最终命名不同，需要改 adapter 常量。
- fallback 仍是本地数据，只有当 admin interview 真实接口落地后，平台面试列表/详情/动作才会切成真实生产链路。
