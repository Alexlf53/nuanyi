# API Resume Domain Structure Prep

任务编号：`API-RESUME-DOMAIN-STRUCTURE-PREP-01`  
日期：2026-07-02  
负责人：小习

## 1. 背景

`apps/api/src/modules/domain/applications/resume-lead.domain-service.ts` 已超过 1100 行，并同时承载：

1. 简历读写和完整度校验。
2. 小程序投递创建、企业 application 动作、状态历史。
3. 面试状态机入口和面试 read model。
4. 平台投递线索池分配、跟进、完单。
5. Prisma read/write repository fallback 编排。
6. 分页、ID、mask、query match 等工具函数。

继续在同一个 service 内叠加线索写事务、面试写事务、残疾人认证契约，会让状态迁移、权限、历史记录和持久化边界互相缠住。本文件定义后续可执行拆分顺序，本刀不做大拆。

## 2. 拆分目标

目标仍遵守公共底座依赖方向：

```text
apps/bff -> domain command/read services -> repository ports/adapters
shared-kernel -> 无业务运行时依赖
```

建议拆分为：

| 目标服务/模块 | 职责 |
| --- | --- |
| `ResumeProfileDomainService` | 当前简历读取、保存、完整度计算、简历快照脱敏前的 domain record 维护。 |
| `ApplicationCommandService` | 小程序投递创建、企业 `mark_suitable` / `mark_not_suitable` / `invite_interview` 写路径、application status history、application 与 lead/interview 写事务编排。 |
| `ApplicationReadService` | 企业 application list/detail read model、query 解析、分页结果组装；不做状态迁移。 |
| `InterviewCommandService` | 面试 accept/reject/cancel/pending_interview/complete/pass/not_pass/reinvite 写路径和 interview status history。 |
| `InterviewReadService` | 企业/小程序面试 list/detail read model、scope guard、query 解析。 |
| `LeadCommandService` | 平台线索 assign/follow/complete、follow record、completion reason、lead status history/follow persistence。 |
| `LeadReadService` | 平台线索池 list/detail read model、SLA 展示字段计算、scope guard。 |
| `ApplicationTransitionPolicy` | application 状态迁移、available action 判定入口的 API domain wrapper；状态值仍来自 shared-kernel。 |
| `InterviewTransitionPolicy` | interview 状态迁移 wrapper；共享 policy 来自 shared-kernel，写入规则在 API domain。 |
| `ResumeLeadHistoryFactory` | application/interview/lead history record 创建，统一 `historyId`、sourceType、operatorId、remark、createdAt。 |
| `ResumeLeadIdFactory` | applicationId、leadId、interviewId、followId 等 ID 生成；后续 Prisma 生产写路径可替换为数据库 ID/sequence。 |
| `ResumeLeadPagination` | page/pageSize 标准化、repository skip/take/count 规格；read service 只组装 `PageResponseDto`。 |

## 3. 迁移顺序

拆分必须小步提交，每一步只搬迁边界，不混新业务功能。

1. **锁测试边界**
   - 保留并扩展 `apps/api/test/resume-lead-contract.test.ts`。
   - 每次搬迁前后都跑 contract test、typecheck、lint。
   - 不改变 endpoint path、DTO shape、错误文案和状态值。

2. **抽纯 helper**
   - 先抽 `ResumeLeadPagination`、`ResumeLeadIdFactory`、`ResumeLeadHistoryFactory`。
   - helper 必须无 NestJS 依赖、无 Prisma 类型泄漏、无 controller DTO 依赖。
   - helper 抽出后原 domain service 仅调用 helper，不改变业务行为。

3. **抽 read service**
   - 先拆 `ApplicationReadService`、`InterviewReadService`、`LeadReadService`。
   - read service 只依赖 repository port 和 mapper，不调用 command service。
   - Prisma list path 后续要下推 `skip/take/count`，fallback in-memory path 保持原 pageItems 行为。

4. **抽 command service**
   - 再拆 `ApplicationCommandService`、`InterviewCommandService`、`LeadCommandService`。
   - command service 是状态变更唯一入口，必须写 status history/follow record。
   - 任何新增 Prisma 写事务都必须先落 repository port contract test。

5. **缩小 facade**
   - `ResumeLeadDomainService` 最后退化为 facade 或被 app service 直接替换为具体 read/command service。
   - 删除 facade 前必须确认所有 BFF provider 注入已稳定，并更新 handoff。

## 4. Repository 分页规格

当前 Prisma read repository 多数 list 方法先 `findMany` 全量取回，再由 domain `pageItems` 内存分页。后续真实数据量上来后要改为 repository 层分页：

```ts
interface ResumeLeadReadPaginationPlan {
  skip: number;
  take: number;
  page: number;
  pageSize: number;
}
```

迁移规则：

1. repository list port 新增分页输入和 total 输出时，先保留旧方法或提供兼容 wrapper。
2. Prisma adapter 使用 `skip`、`take`、`count`，并保持当前 `where/include/orderBy`。
3. in-memory fallback 继续用 `pageItems`，但 read service 的返回 shape 必须一致。
4. 每个 endpoint 单独迁移并补测试：企业 application、企业 interview、小程序 interview、平台 lead 不要一刀全混。

## 5. Persistence Mode Guard 规划

当前 provider 在缺少 `DATABASE_URL` 或 Prisma delegate 不完整时返回 `null`，让 dev 环境回退 in-memory。这个行为开发期可接受，但生产/验收期有误判风险。

后续任务 `API-PERSISTENCE-MODE-GUARD-01` 应引入显式模式：

| 模式 | 行为 |
| --- | --- |
| `auto` | 默认开发模式；有完整 Prisma delegate 则用 Prisma，否则 fallback in-memory。 |
| `memory` | 显式 dev/mock 模式；强制 fallback in-memory，并在 health 中标明。 |
| `prisma` | 生产/验收模式；Prisma provider 不可为 `null`，缺 `DATABASE_URL` 或 delegate 时 startup/health 必须报错。 |

建议环境变量：`NUNYI_API_PERSISTENCE_MODE=auto|memory|prisma`。

本刀只新增只读解析 helper 和 contract test，不改变 runtime provider 行为，避免破坏现有 dev in-memory。

## 6. 禁止混入

后续结构拆分分支禁止混入：

1. 新业务写路径。
2. shared-kernel 状态/DTO 变更。
3. Prisma schema/migration。
4. RBAC/session/foundation audit-log。
5. 残疾人认证契约。
6. 前端页面、adapter、样式变更。

如果拆分过程中发现必须改状态、DTO、schema 或权限，应停止当前结构分支，另开明确任务。

## 7. 测试保护点

每一步至少保护：

1. `POST /api/v1/miniapp/applications` 投递创建和重复投递。
2. 企业 application list/detail/action。
3. 面试状态机和企业/小程序面试 action。
4. 企业/小程序面试 read endpoint scope guard。
5. 平台 lead list/detail/action。
6. Prisma mapper/read/write repository contract。
7. provider fallback：`null` 时 dev path 不坏；显式 `prisma` 模式后不可静默 fallback。
