# ENTERPRISE-A05 Account Multi Role Readback Hold

## 状态

- 当前任务改为 hold：暂不继续合入或推进 `ENTERPRISE-A05-ACCOUNT-MULTI-ROLE-READBACK-01` 运行时页面。
- Lead RBAC task list 口径：企业多角色 UI 等待 API RBAC 账号/角色契约正式合入后再实现；PostgreSQL smoke 仍待真实环境。
- 现有企业端实现分支仅作为候选草稿：`feat/enterprise-a05-account-multi-role-readback-20260714`，提交 `d940ffb4`。
- 候选草稿不得视为可集成功能，后续必须基于正式 API 契约重新 rebase、复核和验收。

## 依赖与 stop line

- 依赖 API 账号/角色契约正式合入：账号角色 list/replace、角色 create/status/delete、`roleStatus/protected/audit` 真实读回。
- 依赖 PostgreSQL smoke 可执行并通过：创建员工、角色读回、初始密码 `123456` 登录、`mustChangePassword` 读回、改密、重启后新密码登录。
- 本轮不改运行时代码，不新增产品交互，不伪造 PostgreSQL smoke。
- 企业端页面继续保持现有 A05 UI contract readiness stop line；多角色 UI 不进入集成口径。

## 验证

- `git diff --check`：通过。
- Runtime/typecheck/build：本轮 docs-only hold，不运行；不声明运行时代码可用。

STATUS: hold recorded; runtime multi-role UI not integration-ready
FILES: enterprise handoff docs only
TEST: git diff --check
NEXT: wait for API RBAC CR conclusion and PostgreSQL smoke, then rebase/review candidate branch before any integration
RISK: integrating `d940ffb4` before API contract and smoke would mask real RBAC behavior
