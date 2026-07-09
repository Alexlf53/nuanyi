# 2026-07-09 admin-lead-interview-set-status-01

## 主题
平台面试记录池接 admin set-status 真接口。

## 本轮改动
- 在现有 `/leads/interviews` 和 `interview-admin-*` adapter 上接入 `POST /api/v1/admin/interviews/:interviewId/set-status`。
- 平台现在可通过真实 API 直接改为：待面试、已拒绝、已取消、已超时；通过、未通过继续走原有 mark-passed / mark-not-passed。
- 成功后继续刷新列表/详情；失败直接展示 API 返回错误。
- 跟进备注能力保留不变。

## 关键文件
- `apps/admin-web/src/features/platform-pages/interviews/interview-admin-contract.ts`
- `apps/admin-web/src/features/platform-pages/interviews/interview-admin-policy.ts`
- `apps/admin-web/src/features/platform-pages/interviews/interview-admin-client.ts`
- `apps/admin-web/src/features/platform-pages/interviews/interview-admin-adapter.ts`
- `apps/admin-web/src/features/platform-pages/interviews/interview-admin-fallback.ts`
- `apps/admin-web/src/features/platform-pages/interviews/interview-module-api.ts`
- `apps/admin-web/src/features/platform-pages/interviews/interviews-page.tsx`

## API 仍缺
- 本轮不做改期、短信、日历、视频会议；这些仍需后续独立 API / 业务能力。
