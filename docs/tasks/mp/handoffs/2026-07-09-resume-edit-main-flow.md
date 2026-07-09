# 小程序在线简历完整编辑主链路

更新日期：2026-07-09
分支：`docs/mp-standard-job-code-display-audit-20260708`

## 1. 主题

- 主题：`在线简历从查看页推进到真实分段编辑保存`
- 目标：把小程序在线简历从“查看 + 假编辑 toast”推进到基础信息、求职期望、个人优势、技能、教育经历、工作经历的真实分段保存，并补上附件简历上传入口的本地选择与校验。

## 2. 改动点

1. 简历首页补齐真实分段入口：
   - `apps/mp/src/pages/resume/index.vue`
   - 新增“求职期望”和“附件简历”区块；保留基础信息、个人优势、技能、教育经历、工作经历入口。
   - 页面增加 `onShow` 重载，分段保存后返回首页即可看到最新数据。
2. 简历编辑页改为真实分段表单：
   - `apps/mp/src/pages/resume/edit.vue`
   - 基础信息、求职期望、个人优势、技能改为真实输入并调用 `saveCurrentResume`。
   - 教育经历、工作经历支持新增、编辑、删除，并按现有 `SaveMiniappResumeRequestDto` 分段保存。
   - 保存前增加基础必填校验，不再使用“保存功能准备中”假 toast。
3. 编辑页 section 能力补齐：
   - `apps/mp/src/pages/resume/edit-view.ts`
   - 新增 `expectation` / `attachment` section 标题和路由解析，删除旧的假保存 toast helper。
4. 附件简历上传入口先接本地选择 seam：
   - `apps/mp/src/pages/resume/edit.vue`
   - 接入 `chooseMessageFile` 选择文件，校验 `pdf/doc/docx` 与 10MB 限制。
   - 当前仅保留本地选择结果和等待上传地址接入的提示，不伪造上传成功。

## 3. 边界与缺口

1. 本轮未改 API / shared-kernel / 企业端 / 平台端。
2. `SaveMiniappResumeRequestDto` 当前没有独立 `personalAdvantage` 字段，因此个人优势暂通过 `workExperiences[0].description` 回写；后续若 API 提供独立字段，应单开任务迁回 adapter 契约。
3. 附件简历当前缺真实上传地址 / 上传结果回写接口；前端已接本地选择与校验，待 API 提供上传地址后再补真实上传。
4. 教育经历 / 工作经历当前按现有 DTO 仅保存学校/学历/专业、公司/职位/描述，时间段等 richer 字段仍待 API 契约扩展。

## 4. 验证

计划执行：

```bash
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
git diff --check
```

## 5. 服务与预览

- 本轮包含小程序运行时代码改动；若需要人工验收，应重新构建小程序产物。
- 预览目录：`/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin`
