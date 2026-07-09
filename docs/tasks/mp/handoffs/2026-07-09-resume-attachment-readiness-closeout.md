# 小程序简历附件与投递校验体验收口

更新日期：2026-07-09
分支：`feat/mp-resume-attachment-readiness-closeout-20260709`

## 1. 主题

- 主题：`附件 metadata 在简历首页、编辑页、投递校验页同源回流`
- 目标：用户在投递前校验发现附件缺失后，补完附件 metadata 或在线简历分段保存，再回到投递校验页时能看到一致的附件状态，不伪造下载能力。

## 2. 改动点

1. 简历 view model 补最小附件展示位：
   - `apps/mp/src/types/models.ts`
   - `apps/mp/src/adapters/miniapp-resume-mapper.ts`
   - 新增 `latestAttachment`，从当前简历响应里映射最近一份附件 metadata，供简历首页、编辑页、投递校验共用。
2. 投递校验附件状态改吃真实 metadata：
   - `apps/mp/src/adapters/resume-adapter.ts`
   - 附件 readiness 不再只写固定“已上传附件 metadata”，改为展示真实文件名和上传时间。
3. 简历首页附件展示更贴近真实状态：
   - `apps/mp/src/pages/resume/index.vue`
   - 缺附件时保留上传引导；有附件 metadata 时展示文件名和最近更新时间，并明确当前只展示附件信息，不提供下载。
4. 简历编辑页附件分段支持保存后回显：
   - `apps/mp/src/pages/resume/edit.vue`
   - 附件上传成功后 reload 简历时，会从 `latestAttachment` 回填当前附件卡片；从投递校验带 `jobId` 进入后，保存返回链路保持原有 `jobId` 回跳。

## 3. 边界与缺口

1. 本轮未改 API / shared-kernel / 企业端 / 平台端。
2. 附件当前只接 metadata 上传结果；真实二进制上传、下载、预览、删除仍待后续 file/material seam。
3. `applications/check` 仍通过现有 readiness item 渲染附件状态，本轮没有重写投递校验页结构。

## 4. 验证

已执行：

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

结果：通过；`build` 仍有既有 Sass legacy warning，非本轮阻断。

## 5. 重启与验收

1. 本轮改了小程序运行时代码，验收前需要重新构建或重新打开小程序预览。
2. 本轮未额外启动本地 dev server；按用户要求只做最小验证，不扩成重型预览联调。
