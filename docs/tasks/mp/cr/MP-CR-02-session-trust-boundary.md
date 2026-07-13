# MP-CR-02 Session Trust Boundary

## 目标

小程序请求只使用 API token/session；本地 `userId`、URL 参数和缓存权限不能决定身份或数据范围。

## 前置与边界

等待 API 小程序 session 真源合同；参考 `docs/decisions/ADR-001-api-rbac-reuse-aegis-model.md`。未就绪前只做 transport 边界准备，不假造 token 或权限。

## 实施范围

- `miniapp-session.ts`：统一保存/读取 token，生成请求认证信息。
- 投递、消息、简历 API adapter：消费统一认证入口，不自行拼接 userId 授权 header。

## 验收

有效 token 重启后仍能读取本人数据；篡改 userId 不能越权；失效 token 返回 401，403 保留错误态且不回填 fixture。完成 target 验证、typecheck、build、handoff、commit、clean 后等 API 合同。
