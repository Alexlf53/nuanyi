# 暖益公共底座入口

版本：v1.0  
日期：2026-06-26  
状态：公共底座长期入口文档

## 1. 本文档的作用

本文档是后续会话、工程师和 agent 判断“这件事是否应该复用公共底座”的默认入口。

详细设计见：

- `docs/superpowers/specs/2026-06-25-暖益公共底座设计.md`

接入检查表见：

- `docs/checklists/public-foundation-adoption.md`

共享契约入口见：

- `packages/shared-kernel/README.md`

## 2. 一句话原则

暖益的公共底座要统一的是招聘闭环里的核心规则：

> 状态一致、规则一致、权限一致、消息一致、留痕一致。

它不是一个重平台，也不是一个提前设计好的万能流程引擎。当前阶段应采用“双层底座”：

1. `领域公共层`：审核、职位、投递、面试、线索、消息、风控。
2. `后台基础层`：认证登录、RBAC、审计日志、文件、字典、系统配置、待办。

## 3. 必须进入公共底座的能力

以下能力一律优先进入公共底座：

1. 审核状态、职位状态、投递状态、面试状态、线索状态、风险等级。
2. 状态展示文案、状态展示色、终态标记、可执行动作元信息。
3. 角色、权限码、菜单权限、按钮权限、数据范围权限。
4. 投递前置校验、简历匹配状态迁移、面试状态迁移。
5. 求职者投递/企业邀约后的简历快照、平台线索、消息、待办联动。
6. 平台客服代录的权限、来源、原因、沟通对象、操作人、前后状态。
7. 审核单、驳回原因、第三方认证结果、人工复核、风控命中。
8. 操作日志、状态历史、文件材料、系统配置、字典枚举。
9. 跨端共享 DTO、查询参数、接口响应契约。

## 4. 不应进入公共底座的能力

以下内容默认不要进入公共底座：

1. 小程序端 JobCard 布局、悬浮按钮动效、大字模式具体样式。
2. 企业端或平台端单个页面的表格列配置。
3. 单页面局部表单拼装逻辑。
4. 还没有稳定口径的运营实验。
5. 通用 BPM、DSL 规则平台、可视化流程编排器。

这些内容可以在端内或任务内复用，但不应抢占公共底座边界。

## 5. 推荐目标结构

正式工程落地后，公共底座建议按以下结构放置：

```text
packages/
  shared-kernel/
    src/status/
    src/enums/
    src/meta/
    src/contracts/
    src/permissions/

services/api/src/modules/
  foundation/
    auth/
    rbac/
    audit-log/
    files/
    dictionaries/
    system-config/
    todo-center/
  domain/
    verification/
    audit-center/
    jobs/
    applications/
    interviews/
    leads/
    lead-followups/
    messages/
    risk/
  apps/
    miniapp-bff/
    enterprise-bff/
    admin-bff/
```

如果当前目录还没有创建，后续任务应在实施计划里沿用这些目标落点。

## 6. 依赖方向

公共底座依赖方向必须保持简单：

```text
apps/bff -> domain -> foundation
shared-kernel -> 无业务运行时依赖
```

约束：

1. `foundation` 不依赖 `domain`。
2. `domain` 可以依赖 `foundation`。
3. `apps/bff` 只做接口裁剪和聚合，不承载核心业务规则。
4. 前端只消费共享状态定义和后端结果，不自己实现完整状态机。

## 7. 新任务开始前的判断

开始任何新任务前，先问四个问题：

1. 这个任务是否新增或修改共享状态？
2. 这个任务是否影响投递、面试、审核、线索、消息、风控任一主链路？
3. 这个任务是否新增权限、日志、文件、配置、字典或待办？
4. 这个任务是否会被两个以上端复用？

只要任一答案是“是”，就先打开：

- `docs/checklists/public-foundation-adoption.md`

## 8. 维护规则

公共底座变更时，至少同步检查：

1. `packages/shared-kernel/README.md`
2. `docs/architecture/public-foundation.md`
3. `docs/superpowers/specs/2026-06-25-暖益公共底座设计.md`
4. 当前任务的 `task-spec.md` 和 `task-handoff.md`

如果只是实现细节变化，不需要重写架构文档；如果状态、权限、依赖方向或模块边界变化，必须更新。

## 9. A04 文件上传底座当前决策

2026-07-09 确认：

1. 先落 `files` 元数据表，字段口径为 `id`、`fileName`、`mimeType`、`fileSize`、`publicUrl`、`ownerType`、`ownerId`、`purpose`、`createdAt`。
2. 企业证照和 logo 归属口径为 `ownerType=company`、`ownerId=companyId`，`purpose` 分别为 `business_license`、`company_logo`。
3. dev 阶段允许继续使用本地生成的 `publicUrl`；真实 OSS 后续只替换 provider，不改前端接口。
