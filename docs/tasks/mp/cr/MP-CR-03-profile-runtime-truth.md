# MP-CR-03 Profile Runtime Truth

## 目标

小程序个人资料与“我的”概览只消费 API 真源，API 不可用时明确展示 error/empty，不回填 fixture 或其他用户数据。

## 只改文件

- `apps/mp/src/adapters/profile-adapter.ts`
- `apps/mp/src/adapters/me-overview-adapter.ts`
- `apps/mp/src/pages/profile/index.vue`
- `apps/mp/scripts/verify-miniapp-profile-runtime-truth.ts`
- `docs/tasks/mp`

## 验收

1. 资料和概览读取统一经过现有 Bearer session/API adapter；不信任本地 userId 作为数据范围。
2. API error/unauthorized 时保留正式 loading/empty/error 状态，不返回 `fixtures/profile.fixture.ts` 数据。
3. 页面继续使用现有 DTO、组件结构和文案，不新增本地权限码或业务状态机。
4. 运行 profile truth guard、小程序 typecheck/build、`git diff --check`，更新 handoff、commit、clean。

## 约束

只做本任务，不修改 API、RBAC、投递、消息、认证或残疾证 adapter；一次只修改列出的 3 个运行时代码文件和 1 个 guard。
