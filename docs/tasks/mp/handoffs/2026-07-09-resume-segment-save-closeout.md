# 小程序在线简历分段保存体验收口

更新日期：2026-07-09
分支：`docs/mp-standard-job-code-display-audit-20260708`

## 1. 主题

- 主题：`分段保存后留在编辑流里，补完再回首页`
- 目标：围绕基础信息、求职期望、教育经历、工作经历、附件简历，把现有分段保存和教育/工作新增删除能力收顺；用户从投递前缺项跳进来，补完后能回流 readiness。

## 2. 分段保存 / 增删点

1. 现有分段保存继续保留：
   - `apps/mp/src/pages/resume/edit.vue`
   - 基础信息、求职期望、教育经历、工作经历、附件简历仍按分段分别保存，不改成整表提交。
2. 教育经历 / 工作经历继续支持新增、编辑、删除：
   - 当前已有能力保留，本轮不重写结构。
3. 保存成功后不再立刻自动返回：
   - `apps/mp/src/pages/resume/edit.vue`
   - 保存成功后先留在当前编辑页，底部按钮改成“继续完善当前分段 / 回到简历首页”，让用户可以连着补多个缺项。
4. 附件 metadata 上传成功后同样保留在当前分段：
   - 继续只展示 metadata 已上传，不伪造可下载。

## 3. 边界与缺口

1. 本轮未改 API / shared-kernel / 企业端 / 平台端 / 官网。
2. 个人优势仍缺独立保存字段，本轮维持现状，不伪造成功。
3. 附件仍只按 metadata 能力展示；真实二进制上传与下载继续依赖后续 material/file seam。

## 4. 验证

已执行：

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

结果：通过；`build` 仍有既有 Sass legacy warning，非本轮阻断。
