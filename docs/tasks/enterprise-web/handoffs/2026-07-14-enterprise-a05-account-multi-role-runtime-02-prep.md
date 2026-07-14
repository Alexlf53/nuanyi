# ENTERPRISE-A05 Account Multi Role Runtime 02 Prep

## 状态

- Worktree：`/Users/hada6/Desktop/工作/暖益/MVP/.worktrees/enterprise-a05-account-role-action-runtime-r2-20260714`
- Branch：`feat/enterprise-a05-account-role-action-runtime-r2-20260714`
- Baseline：`45121d5e docs: record enterprise account postgres smoke`
- 本轮只收口页面里的单角色假设，不扩到角色生命周期页或 API

## 本轮改动

- `accounts-management-board.tsx`
  - 账号列表继续按 `roles[]` 展示，但把停用角色、未绑定角色、数据范围聚合显示收干净。
  - 编辑弹窗新增“当前角色读回”区块，直接展示 `roles[]` 真实结果，不再暗含页面只认一个角色。
  - 写口表单仍保持单选保存，但文案明确提示当前 API 只支持保存 0 或 1 个角色。
- `enterprise-rbac-client.ts`
  - 明确声明账号角色写口约束：`maxRoleIds: 1`、`supportsMultipleRoleWrite: false`。
  - 超过 1 个 `roleIds` 时直接返回中文安全提示，不伪造多角色写成功。
- `verify-enterprise-account-role-action-runtime.mjs`
  - 新增对 0/1 约束提示、多角色读回结构和当前角色读回区块的 source guard。

## Stop Line

- 当前前端仍不能提交真正多角色 replace。
- 受阻塞 API 前置：`API-A05-ENTERPRISE-ACCOUNT-MULTI-ROLE-REPLACE-01`
- 该 API 任务未完成前，企业端只能做多角色读回友好结构，不能把写口偷偷放宽成多选成功态。

STATUS: multi-role-friendly page structure landed while write path honestly remains 0/1 constrained
FILES: accounts board, enterprise rbac client, account role runtime guard, task handoff
TEST: enterprise-web typecheck/build, account role runtime guard, git diff --check
NEXT: once API-A05-ENTERPRISE-ACCOUNT-MULTI-ROLE-REPLACE-01 lands, upgrade modal input from single write selection to real multi-role replace
RISK: current save interaction is intentionally single-write only, even though readback is already multi-role friendly
