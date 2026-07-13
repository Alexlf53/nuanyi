# MP-CR-02 Session Trust Boundary

## 目标

小程序请求只使用 API 签发的 token/session 作为身份来源；本地 `userId`、URL 参数和缓存权限不能决定用户身份或数据范围。

## 前置

API-CR-01 至 03 已合入，且遵循 `docs/decisions/ADR-001-api-rbac-reuse-aegis-model.md` 的 requestContext 约定。

## 实施范围

1. 小程序登录保存 API token，并在投递、面试、消息、简历、认证请求中统一携带。
2. 移除 `x-miniapp-session-user-id` 作为授权依据；它最多保留为非可信兼容字段，不能参与权限判断。
3. 401/403 使用统一错误状态；API 失败不回填 fixture 或其他用户数据。

## 验收

- 篡改本地 userId 不能读取其他用户数据。
- 重启后有效 token 仍可请求本人数据；失效 token 返回 401。
- 无权限动作返回结构化 403，页面保留可消费错误态。

## 收尾

只修改本任务指定的小程序 session/adapters 与最小验证；完成 typecheck、build、真实 API contract、handoff、commit、clean 后等待 CR。
