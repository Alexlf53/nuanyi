# 小程序投递前简历完整度与附件状态收口

更新日期：2026-07-09
分支：`docs/mp-standard-job-code-display-audit-20260708`

## 1. 主题

- 主题：`简历页和投递前校验吃同一份简历完整度`
- 目标：围绕“编辑在线简历/附件简历 -> 投递前校验 -> 发起投递”，把基础信息、求职期望、教育/工作经历、附件状态的提示统一，并给缺项直接跳编辑入口。

## 2. 改动点

1. 简历完整度统一来源：
   - `apps/mp/src/adapters/resume-adapter.ts`
   - 新增 `createResumeReadinessItems`，用当前真实简历生成基础信息、求职期望、教育经历、工作经历、附件简历五项状态。
2. 投递前校验吃真实简历状态：
   - `apps/mp/src/adapters/application-adapter.ts`
   - `loadApplicationCheckData` 现在会额外加载当前简历，并把 readiness items 注入“资料准备”区块，不再依赖固定 `resumeMissingFields` 文案。
3. 缺项跳转直达编辑页：
   - `apps/mp/src/pages/applications/check.vue`
   - 点击基础信息 / 求职期望 / 教育经历 / 工作经历 / 附件简历，会直接跳到对应简历编辑分段。
4. 附件状态口径对齐：
   - `apps/mp/src/pages/resume/index.vue`
   - 附件已上传时明确只表示 metadata 已同步，当前不展示可下载。

## 3. 边界与缺口

1. 本轮未改 API / shared-kernel / 企业端 / 平台端 / 官网。
2. 附件当前仍只表示 metadata 已上传；真实二进制上传与下载继续依赖后续 material/file seam。
3. 投递前校验页当前仍沿用既有 precheck blockReasons；本轮只是把页面上展示的“缺项入口”换成真实简历状态。

## 4. 验证

已执行：

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

结果：通过；`build` 仍有既有 Sass legacy warning，非本轮阻断。
