# 2026-07-09 admin-interviews-real-admin-api-01

## 主题
平台端面试切真实 admin API。

## 本轮改动
- `/interviews` 的 list/detail 默认读取真实 admin API：`GET /api/v1/admin/interviews`、`GET /api/v1/admin/interviews/:interviewId`。
- 跟进备注默认写真实 admin API：`POST /api/v1/admin/interviews/:interviewId/follow-records`。
- 结果记录按通过/未通过分别切真实 admin API：`POST /api/v1/admin/interviews/:interviewId/mark-passed`、`POST /api/v1/admin/interviews/:interviewId/mark-not-passed`。
- 页面仍只消费 adapter/view model；接口失败时才回退本地 fallback，不穿透企业端或小程序端接口。

## 关键文件
- `apps/admin-web/src/features/platform-pages/interviews/interview-admin-policy.ts`
- `apps/admin-web/src/features/platform-pages/interviews/interview-admin-client.ts`
- `apps/admin-web/src/features/platform-pages/interviews/interview-admin-adapter.ts`
- `apps/admin-web/src/features/platform-pages/interviews/interviews-page.tsx`

## 真实 API 接入点
- list: `GET /api/v1/admin/interviews`
- detail: `GET /api/v1/admin/interviews/:interviewId`
- followup: `POST /api/v1/admin/interviews/:interviewId/follow-records`
- result passed: `POST /api/v1/admin/interviews/:interviewId/mark-passed`
- result not passed: `POST /api/v1/admin/interviews/:interviewId/mark-not-passed`

## fallback 保留点
- 仅在真实接口失败、返回异常或本地库未就绪时回退。
- fallback 继续保底本地列表/详情/动作演示，但不伪造成真实接口成功。

## 验证
- `pnpm --filter @nuanyi/admin-web lint`
- `pnpm --filter @nuanyi/admin-web typecheck`
- `pnpm --filter @nuanyi/admin-web build`
- `git diff --check`

## 风险
- 当前 worktree 里还未看到 admin interview controller 源码，平台端本轮按已确认接口口径对接；若 API 最终 payload 字段名与当前 mapper 假设不同，需在 adapter mapper 一处收口修正。
