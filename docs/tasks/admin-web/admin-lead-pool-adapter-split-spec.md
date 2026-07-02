# 平台端线索池 adapter 拆分规格

日期：2026-07-02

任务编号：`ADMIN-LEAD-POOL-CR-FIX-01` / `ADMIN-LEAD-POOL-ADAPTER-SPLIT-CONTRACT-01` / `ADMIN-LEAD-POOL-ADAPTER-SPLIT-MAPPER-01` / `ADMIN-LEAD-POOL-ADAPTER-SPLIT-CLIENT-01` / `ADMIN-LEAD-POOL-ADAPTER-SPLIT-MOCK-01` / `ADMIN-LEAD-POOL-ACTION-ADAPTER-SPLIT-01`

状态：`contract/policy/meta`、mapper、client、mock 与 actions 已拆分，后续 facade cleanup 待分刀

## 背景

`apps/admin-web/src/features/platform-pages/leads/lead-pool-api.ts` 已超过 1000 行，当前同时承载：

1. 页面 view model 和 query/payload contract。
2. 状态/来源/完单原因展示 meta。
3. mock fixture 和 mock adapter。
4. API client、请求路径、错误处理。
5. API DTO 到 view model 的 mapper。
6. action endpoint、action payload 和响应边界。
7. 策略常量与 source/type guard 依赖 token。

继续堆叠会让真实 API 接入、mock 壳、mapper 和 action 一致性策略互相遮挡。后续应分阶段拆分，避免在一次业务刀里做大规模迁移。

## 目标结构

建议后续拆到同目录 `apps/admin-web/src/features/platform-pages/leads/`：

| 文件 | 职责 |
| --- | --- |
| `lead-pool-contract.ts` | 前端页面 view model、filter query、action payload、adapter interface、稳定常量类型。 |
| `lead-pool-policy.ts` | API/mock source、search trigger、table scroll、real action policy、safe error copy policy。 |
| `lead-pool-meta.ts` | 线索主状态、来源、完单原因、简历匹配/面试状态展示 meta；优先消费 shared-kernel meta。 |
| `lead-pool-mapper.ts` | `ApplicationLeadDto` 到 `LeadPoolDetail/LeadPoolRow` 的 mapper、脱敏、SLA 展示计算。 |
| `lead-pool-api-client.ts` | `requestJson`、API base URL、headers、endpoint path builder、结构化错误读取。 |
| `lead-pool-actions.ts` | `assign/followup/complete` action payload 组装、action response detail 校验、action endpoint policy。 |
| `lead-pool-mock.ts` | mock fixture、mock list/detail；mock action 必须显式不可用或 prepare-only。 |
| `lead-pool-api.ts` | facade，只导出页面使用的 `leadPoolApi` 和兼容旧 import 的稳定出口；逐步变薄。 |

## 禁止项

1. 不在页面 TSX 直接 `fetch`。
2. 不在 mapper 里新增线索主状态；主状态仍只有 `pending_assignment/pending_follow/following/completed`。
3. 不把 `completionReason` 拼成 `leadStatus`。
4. 不引入联系成功/失败、`continue_processing`、`no_show/爽约` 作为 MVP 状态。
5. 不在 mock adapter 里假成功改业务状态，除非明确标记为 prepare-only 且不会用于 API 模式。
6. 不把私有证件号、残疾证号、附件 URL 暴露进 view model。
7. 不把 action response 覆盖到刷新后的真实 API detail 上来掩盖后端未持久化。

## 迁移顺序

1. `ADMIN-LEAD-POOL-ADAPTER-SPLIT-CONTRACT-01`
   - 抽 `lead-pool-contract.ts`、`lead-pool-policy.ts`、`lead-pool-meta.ts`。
   - 不改页面行为；只移动类型和纯常量。
   - 已完成：`lead-pool-api.ts` 保持 facade/兼容导出，页面 import 不迁移；source/type guard 已补新文件边界。
2. `ADMIN-LEAD-POOL-ADAPTER-SPLIT-MAPPER-01`
   - 抽 `lead-pool-mapper.ts`。
   - 保持现有 typecheck 对脱敏、状态分层、SLA 规则的覆盖。
   - 已完成：`ApplicationLeadDto -> LeadPoolDetail/LeadPoolRow`、脱敏、状态/来源归一化、业务时间、SLA 展示计算已迁入 mapper；`lead-pool-api.ts` 保持 facade/兼容导出。
3. `ADMIN-LEAD-POOL-ADAPTER-SPLIT-CLIENT-01`
   - 抽 `lead-pool-api-client.ts`。
   - 保持 API path/query/action endpoint guard。
   - 已完成：`requestJson`、API base URL/session header、响应 envelope/error 解析和 list query builder 已迁入 client；`lead-pool-api.ts` 保持 facade/兼容导出。
4. `ADMIN-LEAD-POOL-ADAPTER-SPLIT-ACTIONS-01`
   - 抽 `lead-pool-actions.ts`。
   - 保持 action response 必须映射有效 detail；API 模式刷新后以后端 detail 为准。
   - 已完成：`ADMIN-LEAD-POOL-ACTION-ADAPTER-SPLIT-01` 已抽 `lead-pool-action-api.ts`，承接 assign/followup/complete path、request body、POST init、action response detail 校验与真实 action adapter。
5. `ADMIN-LEAD-POOL-ADAPTER-SPLIT-MOCK-01`
   - 抽 `lead-pool-mock.ts`。
   - mock fixture 和 mock action 边界必须集中，不散落页面。
   - 已完成：mock fixture、mock list/detail filter/helper、mock unavailable action 已迁入 mock 文件；`lead-pool-api.ts` 保持 facade/兼容导出。
6. `ADMIN-LEAD-POOL-ADAPTER-FACADE-CLEANUP-01`
   - 收薄 `lead-pool-api.ts` facade。
   - 更新 import 和 guard，确保页面只依赖 facade 或明确的 contract/meta。

## 验收标准

每一刀拆分都必须满足：

1. `/leads` 页面行为不变。
2. `pnpm --filter @nuanyi/admin-web typecheck` 通过。
3. `pnpm --filter @nuanyi/admin-web lint` 通过。
4. `pnpm --filter @nuanyi/admin-web build` 通过。
5. `git diff --check` 通过。
6. 若改运行时代码，启动临时 admin-web 服务并探活 `/leads` HTTP 200。
7. handoff 写清本刀只移动了哪些职责、未触碰哪些契约。

## 当前 CR 修正规则

本刀先修正 action 后刷新一致性：

1. action response 可以在提交成功后短暂展示，用于给运营即时反馈。
2. API 模式下，详情刷新成功后必须以后端 detail 为准。
3. 只有 mock/prepare-only source 可以在刷新后保留 action response。
4. 若刷新失败，页面可保留 action response，但必须展示安全中文失败提示，不能把它说成后端已持久化一致。
