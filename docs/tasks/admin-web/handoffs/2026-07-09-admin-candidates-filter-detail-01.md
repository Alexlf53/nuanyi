# 2026-07-09 admin-candidates-filter-detail-01

## 主题
平台端候选人池筛选与详情体验收口。

## 本轮改动
- 列表补了最小本地筛选：关键词、残障认证状态、附件状态。
- 筛选只作用当前 candidate view model / fallback 数据，没有硬造 API query 约定。
- 详情抽屉补了加载中、加载失败空态和重试。
- 页面仍只消费 candidate view model，不直拼 API DTO。

## 关键文件
- `apps/admin-web/src/features/platform-pages/candidates/candidate-pool-api.ts`
- `apps/admin-web/src/features/platform-pages/candidates/candidates-page.tsx`

## API 仍缺
- candidates list/detail 的稳定 query 契约还没定，当前只预留读取 seam。
- 详情里的教育/工作经历、残障认证摘要、附件状态、来源记录仍需 API 给出稳定 DTO。
