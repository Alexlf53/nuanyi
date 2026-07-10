# ENTERPRISE-D07-APPLICATION-RESUME-SNAPSHOT-READBACK-01

## 改动

- `/applications` 列表 DTO 直接对齐 shared-kernel `EnterpriseApplicationListItemDto`，展示真实 API 的求职者摘要、投递职位、投递时间、当前状态和状态来源。
- 详情 DTO 直接对齐 `EnterpriseApplicationDetailDto.resumeSnapshot`，继续展示投递时的基础信息、求职期望、教育、工作、技能、无障碍信息和附件。
- 用户可见的手机号、附件缺失提示改为自然中文空态。

## 验证

- `pnpm --filter @nuanyi/enterprise-web typecheck`
- `pnpm --filter @nuanyi/enterprise-web build`
- `git diff --check`

## 边界与风险

- API D06 当前契约已明确返回投递时 `resumeSnapshot`，企业端未回退到在线简历当前值，也未伪造快照。
- 状态历史继续读取 API `statusHistory`；企业端不新增状态机。
- API 未返回附件 `downloadUrl` 时只展示无可下载附件，不生成下载地址。
