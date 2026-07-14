# ADMIN-PERF Interview Detail Fanout

## 任务

消除平台面试列表首屏的 `1 + N` 详情读取，保留现有列表筛选、分组统计、详情与动作读回。

## 改动

- 列表 adapter 仅请求一次 `/admin/interviews`，直接消费现有 list DTO 映射列表、筛选和分组统计，不再逐条请求 detail。
- 新增单条详情 adapter boundary；用户打开详情或启动单条动作时才读取 detail，并在页面状态中缓存该条结果。
- 跟进、结果和状态动作仍使用既有 action 后详情读回；随后刷新列表时复用该读回结果，避免额外 detail 请求。
- 新增请求扇出回归，锁定首屏仅有一次 list request、没有 detail request。

## 验证

- `pnpm --filter @nuanyi/admin-web acceptance:admin-interview-detail-fanout`：通过，首屏 list request count 为 1。
- `pnpm --filter @nuanyi/admin-web typecheck`：通过。
- `pnpm --filter @nuanyi/admin-web build`：通过。
- `git diff --check`：通过。

## 风险与未完成事项

- 非阻断：列表 DTO 未提供的详情字段仍只在用户打开单条详情后读取；未扩大 API contract。
- 未完成：无。

## Git

- 分支：`feat/admin-interview-detail-fanout`
- 运行时代码已由 `72e9dda9 perf: defer admin interview details` 合入当前 main；rebase 后本分支无额外运行时代码改动。
- 文档修正提交：本次 handoff 修正单独提交；提交后工作树 clean。
