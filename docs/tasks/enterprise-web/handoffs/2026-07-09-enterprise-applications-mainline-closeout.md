# 2026-07-09 ENTERPRISE-APPLICATIONS-MAINLINE-CLOSEOUT-01

任务状态：已完成；企业端固定工位 `/Users/hada6/.codex/worktrees/dcf0/MVP` 当前分支 `feat/enterprise-jobs-new-feedback-pass-20260709` 完成“收到的简历”主链路一刀真实接入。

本轮主题：收到的简历详情可读 + 附件简历直接下载

本轮实际改动：

1. 企业端简历详情 view model 新增 `mobile`、`attachmentResumeUrl`，已投递到本企业职位的简历详情优先展示 DTO 提供的完整手机号；如果 DTO 没有明文手机号，继续展示现有脱敏值，不伪造完整号码。
2. 在线简历详情按企业查看链路补齐基础信息、求职期望、教育经历、工作经历、技能 / 个人优势、无障碍 / 残障信息、附件信息的可读展示。
3. 附件简历按钮改成“下载附件简历”；有真实下载地址就直接下载，没有地址就禁用并明确显示“等待 API 下载地址”。

验证与结果：

1. `pnpm --filter @nuanyi/enterprise-web lint`：通过。
2. `pnpm --filter @nuanyi/enterprise-web typecheck`：通过。
3. `pnpm --filter @nuanyi/enterprise-web build`：通过。
4. `git diff --check`：通过。

服务状态：

1. 本轮改的是 `/applications` 运行时代码。
2. 本轮未重启企业端 3002；当前不是马上验收任务。

API 仍缺什么：

1. shared-kernel 的企业端 `EnterpriseApplicationDetailDto.resumeSnapshot` 仍是 `MaskedResumeSnapshotDto`，没有稳定的完整手机号字段保证；当前前端只在 DTO 真给出 `basicInfo.mobile` 时展示完整手机号，否则按脱敏值展示。
2. 附件下载 URL 当前也不是企业端 detail DTO 的稳定契约字段；前端先消费现有 adapter seam 里的 `downloadUrl`，没有就禁用按钮并提示等待 API 下载地址。
