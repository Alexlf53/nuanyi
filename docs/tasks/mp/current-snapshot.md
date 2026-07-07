# 小程序当前快照

更新日期：2026-07-07

- 当前分支：`feat/mp-enterprise-published-jobs-visibility-20260707`；独立 worktree：`/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/codex/mp-enterprise-published-jobs-visibility-20260707`。
- 当前任务：`MP-ENTERPRISE-PUBLISHED-JOBS-VISIBILITY-01`；修复小程序职位页把 API 加载失败静默降级成空列表的问题，并补企业端职位上架后小程序可见的 API 应用层回归守卫。
- 根因判断：API 纵向 HTTP smoke 已证明企业保存草稿、提交审核、平台审核通过、企业上架后，`/api/v1/miniapp/jobs?city=杭州市` 能返回同一个职位；用户看到“小程序没有企业上架职位”更可能来自小程序运行态请求失败时被 `loadJobHomeData()` 吞掉并显示普通空态，无法区分“真无职位”和“API/预览/API base 失败”。
- 本轮修复：`loadJobHomeData()` 不再 catch 后返回空列表；`pages/jobs/index.vue` 新增 `refreshJobs()`，初次加载和错误态重试共用同一路径，失败时显式进入 `error` runtime state。
- 行为边界：不改 shared-kernel 状态/DTO/权限码，不改企业端/平台端页面，不新增小程序本地职位 fixture，不绕过 adapter 直接请求 API。
- 验证结果：真实 HTTP smoke 通过；`job-posting-flow` 新增企业端 service 到小程序 service 可见性回归并通过；小程序 job API source/mapper/request guards、`@nuanyi/mp typecheck/lint/build/build:mp-weixin`、`@nuanyi/api typecheck`、`git diff --check` 均通过。`apps/mp/dist/build/mp-weixin` 生成时间为 `2026-07-07 11:32:42 CST`；Sass legacy JS API warning 仍是既有非阻断。
