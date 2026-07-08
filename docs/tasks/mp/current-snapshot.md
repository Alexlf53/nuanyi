# 小程序当前快照

更新日期：2026-07-08

- 当前主仓：本地 `main` 已到 `f681b813 merge: mp job verify ponytail slim`。
- 当前分支：`refactor/mp-job-verify-slim-06-20260708`。
- 当前任务：`MP-JOB-VERIFY-PONYTAIL-SLIM-06`；小程序 job/application 三个 verify 文件重复断言瘦身。
- 盘点结果：`verify-miniapp-application-record-source.ts` 中记录页裸 `<RecordCard>` 检查已被后续 `RecordStatusSection` 与 `RecordCard` 具体渲染检查覆盖；`submitInterviewAction` 裸函数名检查已被非 pending/重复提交/API 分支刷新等具体断言覆盖。
- 本轮改动：不改 runtime，只删除上述 2 条重复断言；目标 3 文件统计 `267 -> 265`，净减 2 行。
- 边界：不改 API/shared-kernel/企业端/平台端；保留职位详情不展示未发布/下架、投递只在 canApply 后 create、create 失败释放 submitting 且不假成功、职位列表不依赖本地标准岗位 catalog。
- 验证结果：定向 `verify-miniapp-job-api-source.ts`、`verify-miniapp-application-api-source.ts`、`verify-miniapp-application-record-source.ts` 通过；全量 `apps/mp/scripts/verify-miniapp-*` 通过，测试职位 `小程序预览联调职位 1783489521700` / `job-14`；`pnpm --filter @nuanyi/mp typecheck`、`lint`、`build`、`build:mp-weixin` 通过；`git diff --check` 通过；Sass legacy JS API warning 仍为既有非阻断；预览目录 `apps/mp/dist/build/mp-weixin` 生成时间 `2026-07-08 13:46:32 CST`。
