# 2026-07-09 admin-official-leads-real-api-01

## 主题
平台官网线索切真实 API 主链路。

## 改动点
- 企业入驻线索页固定走 `identity=enterprise`，残障注册线索页固定走 `identity=jobseeker`。
- 官方线索 adapter 默认改走真实 `/api/v1/admin/marketing/contact-leads` 列表/详情/分配/跟进/完单接口。
- 接口失败或本地数据库未初始化时，才回退到现有 mock fallback；动作失败不伪造成功。

## 验证
- `pnpm --filter @nuanyi/admin-web lint`
- `pnpm --filter @nuanyi/admin-web typecheck`
- `pnpm --filter @nuanyi/admin-web build`
- `git diff --check`

## 风险
- 若本地 API 数据库未初始化或 admin 营销线索种子为空，会走 fallback，需配合 API 环境确认真实数据。
- 当前仍只保留现有页面必要筛选映射，未扩搜索高级筛选。
