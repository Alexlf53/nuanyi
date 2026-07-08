# 小程序当前快照

更新日期：2026-07-08

- 当前主仓：本地 `main` 已到 `d672321e merge: mp standard job code docs audit`。
- 当前分支：`docs/mp-standard-job-code-display-audit-20260708`。
- 当前任务：职位详情继续补 1 个最小真实改动，但优先确认标准岗位名是否终于可用。
- 盘点结果：职位详情链路当前仍拿不到可安全展示的 `standardJobName`。同时回退到已有稳定字段后，优先候选 `headcountText` 已经在“岗位信息”区块展示，当前没有新的同级最小优化点适合继续硬做，因此本轮 stop line。
- 本轮改动：docs-only，记录“标准岗位名仍未接入 + `headcountText` 已在位，本轮停止继续改 runtime”。
- 边界：不改 API/shared-kernel/企业端/平台端；保留 `canApply` 后才 create、create 失败释放 `submitting` 且不假成功、不新增职位 tab、不碰“我的”求职期望入口。
- 验证结果：`git diff --check` 通过；本轮为 stop-line docs-only，未重跑 typecheck/build。
