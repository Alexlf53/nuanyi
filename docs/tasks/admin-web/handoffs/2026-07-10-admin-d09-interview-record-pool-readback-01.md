# ADMIN-D09-INTERVIEW-RECORD-POOL-READBACK-01

## 任务状态

已完成平台端线索管理二级菜单 `/leads/interviews` 面试记录池读回收口。

## 改动范围

- `apps/admin-web/src/features/platform-pages/interviews/interview-admin-client.ts`：对齐真实 admin interviews API 分页列表、详情、跟进、结果记录和 set-status action result。
- `apps/admin-web/src/features/platform-pages/interviews/interview-admin-adapter.ts`：列表/详情/动作默认走真实 API；动作失败直接抛出接口中文错误，不再走本地成功回写。
- `apps/admin-web/src/features/platform-pages/interviews/interview-admin-mapper.ts`：按 API 嵌套字段映射候选人、企业、职位、面试时间、方式、地点/链接、联系人、状态、来源、状态时间线和跟进记录。
- `apps/admin-web/src/features/platform-pages/interviews/interviews-page.tsx`：保留 5 组状态筛选，详情新增跟进记录展示，状态动作支持待面试、通过、未通过、已拒绝、已取消、已超时；清理页面工程说明文案。
- `apps/admin-web/src/features/platform-pages/interviews/interview-module-foundation.typecheck.ts`：同步现有源码检查口径。

## 未触碰范围

- 未新增一级菜单、批量操作、复杂权限、改期、短信、日历、视频会议、人才搜索或 VIP。
- 未改 API、shared-kernel、企业端、小程序端、官网端。

## 验证

- `pnpm --filter @nuanyi/admin-web typecheck`：通过。
- `pnpm --filter @nuanyi/admin-web build`：通过。
- `git diff --check`：通过。
- `curl -I --connect-timeout 5 http://127.0.0.1:3003/leads/interviews`：HTTP 200。
- `curl --connect-timeout 3 -sS http://127.0.0.1:3001/api/v1/health`：3001 未启动，连接失败。

## Stop Line / 风险

- 本轮前端已按真实 API shape 对齐，但本地 3001 未启动，未做真实数据库读写 smoke。
- 如果 API 列表不返回 `statusHistory`，页面来源会显示“未提供”；如产品要求精确来源字段，需要 API 在 list/detail 增加稳定 `source` 或 `sourceLabel`。

## Git 状态

- 分支：`feat/admin-d09-interview-record-pool-readback`
- 本轮提交范围仅包含 `apps/admin-web` 面试记录池相关代码和平台 handoff。
