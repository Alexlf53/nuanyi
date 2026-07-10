# ENTERPRISE-D08-APPLICATION-STATUS-ACTION-READBACK-01

## 改动

- `/applications` 详情动作区补齐 `标记已查看` 和 `取消投递` 的前端动作边界；当前后端未返回可执行动作时按钮保持禁用和自然中文提示。
- 合适、不合适、邀约面试继续走真实 action result；成功后刷新列表和当前详情，展示最新状态来源、备注、更新时间和状态历史。
- 修正动作失败与刷新失败反馈：失败只提示一次；动作已执行但列表刷新失败时展示对应中文提示，不继续展示成功态。
- 投递动作错误文案保留后端中文业务错误；未识别错误仍收敛为安全中文。

## 验证

- `pnpm --filter @nuanyi/enterprise-web typecheck`
- `pnpm --filter @nuanyi/enterprise-web build`
- `git diff --check`
- `/applications` HTTP 200

## 边界与风险

- API 当前已有 `mark-suitable`、`mark-not-suitable`、`invite-interview`；未发现 `mark-viewed` 和 `cancel` 写入口，企业端不伪造这两个动作成功。
- 状态文案继续复用现有 application policy/shared 状态，不新增投递状态机。
- 不涉及人才搜索、VIP、offer、平台端、小程序或 API 改动。
