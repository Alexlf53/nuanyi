# API-CR-08 Resume Lead Boundary Split

## 实现

- 新增 `ResumeLeadApplicationPort`，明确企业投递编排可消费的 resume-lead application 能力集合。
- 企业 application service 改为依赖该 port 类型，Nest 仍复用现有 `ResumeLeadDomainService` provider；不改变 controller、DTO、权限、数据范围和状态语义。
- Prisma read repository 仍通过既有 domain port 注入，未新增持久化模式或跨端行为。

## 验证

- `pnpm --filter @nuanyi/api exec tsx test/resume-lead-boundary-contract.test.ts` 通过。
- `pnpm --filter @nuanyi/api typecheck` 通过。
- `pnpm --filter @nuanyi/api build` 通过。
- `git diff --check` 通过。
- 既有 `resume-lead-enterprise-application-contract.test.ts` 在消息服务返回形状处失败，未由本切片引入或修改。

## Git

- 分支：`feat/api-cr-08-resume-lead-boundary-split-20260714`
- 本轮仅做一个 port/interface 边界切片，不进入 CR-09/10。
- 提交后工作树应为 clean。
