# 平台端线索池与审核壳回归验收清单

日期：2026-07-02

任务编号：`ADMIN-LEAD-POOL-AUDIT-ACCEPTANCE-GUARD-01`

状态：Acceptance guard for current MVP scope

## 范围

本文锁定平台端当前 MVP 口径，覆盖：

1. `/leads` 投递线索池。
2. `/audit/company-onboarding` 企业入驻审核。
3. `/audit/disability-certifications` 残疾人认证审核页壳。

本清单不接真实残疾人认证 API，不新增或修改线索状态、审核状态、权限码、DTO、日志契约或材料访问契约。

## `/leads` 投递线索池

必须保持：

1. 主状态只允许：
   - `pending_assignment`：待分配。
   - `pending_follow`：待跟进。
   - `following`：跟进中。
   - `completed`：已完单。
2. 动作矩阵：
   - 待分配：分配、查看。
   - 待跟进：再次分配、跟进、查看。
   - 跟进中：继续跟进、完单、查看。
   - 已完单：查看。
3. 完单原因是字段，不得拼成主状态；不得出现 `completed_reason` 之类状态。
4. MVP 不展示、不判断“联系成功/联系失败”，不得引入 `no_show/爽约`。
5. 不展示、不写入 `continue_processing`。
6. SLA 只作为展示规则：`applicationStatus in submitted/viewed` 且持续超过 2 天时标红，不写回状态。
7. 页面不得直接 `fetch`，动作和读取继续走 `lead-pool-api` adapter。
8. 错误提示必须转安全中文，不透出 URL/header/token/后端原始错误。
9. 分配、跟进、完单成功后刷新列表和详情；跟进记录/操作日志以 action 返回或详情刷新为准。
10. 完单备注当前不随完单提交，页面必须明确提示。

守卫文件：

- `apps/admin-web/src/features/platform-pages/leads/lead-pool.typecheck.ts`
- `apps/admin-web/src/features/platform-pages/shared/admin-acceptance-guard.typecheck.ts`

## `/audit/company-onboarding` 企业入驻审核

必须保持：

1. 企业入驻审核使用当前审核 adapter 和页面壳，不在页面散落 direct fetch。
2. Tab、状态展示、日志 Drawer 继续走平台端共享入口：
   - `AdminStatusTabs`
   - `CompanyAuditTable`
   - `CompanyAuditLogDrawer`
   - `AdminStatusBadge`
3. 企业入驻已有真实审核动作和批量通过，不与残疾人认证 pending shell 混用。
4. 后续抽审核壳时，企业字段配置、批量通过、驳回表单、企业入驻审核 API 错误语义仍属于页面/adapter 边界。

守卫文件：

- `apps/admin-web/src/features/platform-pages/shared/audit-shell-componentization-boundary.typecheck.ts`
- `apps/admin-web/src/features/platform-pages/shared/admin-acceptance-guard.typecheck.ts`

## `/audit/disability-certifications` 残疾人认证审核页壳

必须保持：

1. 当前仍是 `mock_shell` + pending contract，仅用于页面壳复用验证，不代表真实审核数据。
2. 页面必须继续展示待 API 接入/页面壳复用验证/不代表真实审核数据的提示。
3. 不出现真实 endpoint，例如 `/api/v1`、`GET /`、`POST /`、`type=disability_certificate` 等未落地契约。
4. 不新增权限码、`canApprove/canReject`、真实通过/驳回 action。
5. 不出现 `messageApi.success`、`approve(`、`reject(` 等 fake success。
6. 不展示 mock 文件链接、私有材料 URL 或材料下载入口。
7. 详情、日志、状态继续复用：
   - `ReviewDetailSections`
   - `ReviewDetailText`
   - `ReviewLogDrawer`
   - `AdminStatusBadge`
8. pending contract token 必须保留：
   - `pending_shared_kernel_contract`
   - `pending_api_contract`
   - `pending_rbac_contract`
   - `pending_file_contract`
   - `pending_log_contract`

守卫文件：

- `apps/admin-web/src/features/platform-pages/audit/disability-certification-audit.typecheck.ts`
- `apps/admin-web/src/features/platform-pages/shared/audit-shell-componentization-boundary.typecheck.ts`
- `apps/admin-web/src/features/platform-pages/shared/admin-acceptance-guard.typecheck.ts`

## 审核壳组件化边界

可复用：

1. 状态展示外观：`AdminStatusBadge`。
2. 详情字段展示：`ReviewDetailSections` / `ReviewDetailText` / `ReviewDetailLinkStack`。
3. 日志 Drawer 外观、loading、空态、分页：`ReviewLogDrawer`。
4. 时间筛选：`AdminTimeRangeFilter`。
5. Tabs 样式和数量展示：`AdminStatusTabs` / `buildAdminTabItems`。
6. 安全中文错误和空态口径。

不可直接复用或必须等待契约：

1. 审核类型。
2. 审核状态/DTO。
3. 权限/RBAC。
4. 通过、驳回、批量审核等真实动作。
5. 材料访问字段、下载 token、私有 URL 策略。
6. 日志 DTO、分页来源和日志读取权限。

## 验证命令

每次改动这些页面或相关 adapter/guard 后至少运行：

```bash
pnpm --filter @nuanyi/admin-web typecheck
pnpm --filter @nuanyi/admin-web lint
pnpm --filter @nuanyi/admin-web build
git diff --check
```

若改运行时代码、路由、样式或 adapter，还需启动 admin-web 临时服务并探活：

```bash
curl -I --max-time 5 http://127.0.0.1:<port>/leads
curl -I --max-time 5 http://127.0.0.1:<port>/audit/company-onboarding
curl -I --max-time 5 http://127.0.0.1:<port>/audit/disability-certifications
```

## 后续接入条件

残疾人认证真实接入前，必须先由 API/shared-kernel 收口：

1. 审核类型和状态。
2. 列表/详情/日志/审核动作 DTO。
3. RBAC 权限码。
4. 材料访问字段和脱敏规则。
5. 操作日志分页与错误语义。
