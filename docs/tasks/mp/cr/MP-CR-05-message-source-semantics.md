# MP-CR-05 消息来源语义

## 目标

小程序站内消息、未读数和关联信息只消费 API 返回，不用 fixture 或页面本地状态拼造业务消息。

## 验收

1. 消息列表和未读数来自 `/api/v1/miniapp/messages` 及现有 API DTO。
2. API 错误或未授权时显示正式 error/empty，不回填本地消息。
3. 消息类型、关联对象、已读状态和文案保持现有 shared DTO 语义。
4. 不修改 API、RBAC、投递或认证逻辑。

## 验证

- 小程序 message source semantics guard
- `pnpm exec tsc --noEmit`
- `pnpm exec vite build`
- `git diff --check`
