# application records read mainline

更新时间：2026-07-09

## 主题

miniapp application records/detail 主流程读链。

## 改动点

1. `apps/api/src/modules/apps/miniapp/applications/application.application-service.ts`
   - 补 miniapp application records `list/detail` 读链
   - 复用现有 application read model，不新增 shared-kernel DTO 或新状态机
2. `apps/api/src/modules/apps/miniapp/applications/application.controller.ts`
   - 新增 `GET /api/v1/miniapp/applications`
   - 新增 `GET /api/v1/miniapp/applications/:applicationId`
3. `apps/api/src/modules/apps/miniapp/applications/application.dto.ts`
   - 只在 API 本地补最小 list/detail response DTO
4. `apps/api/src/modules/apps/resume-lead.mapper.ts`
   - 补 miniapp application list/detail response mapping
5. `apps/api/test/resume-lead-miniapp-application-contract.test.ts`
   - 锁 create 后 miniapp records list/detail 可连续读到自己的投递
   - 锁 detail 不会跨用户读到别人的投递

## 验证

- `pnpm --filter @nuanyi/api exec tsx test/resume-lead-miniapp-application-contract.test.ts`
- `pnpm --filter @nuanyi/api typecheck`
- `pnpm --filter @nuanyi/api lint`
- `pnpm --filter @nuanyi/api build`
- `git diff --check`

## 风险

1. 这轮只补 miniapp application records/detail 读链，不扩 enterprise/admin 新接口。
2. list/detail 当前优先走现有 in-memory/domain read model；后续若切 Prisma read path，需保持 response shape 不变。
