# 2026-07-09 admin-interviews-detail-followup-mainflow-01

## 主题
平台端面试详情与跟进处理主链路首轮可用化。

## 改动点
- 面试详情补上最近跟进/备注和历史记录主视图，至少能看企业、职位、求职者、面试安排、当前状态、最近备注。
- 平台侧新增“记录跟进”弹窗，支持在详情或列表入口记录最新跟进备注。
- 结果记录和跟进备注提交后都会刷新详情、列表和时间线，失败只提示中文错误，不伪造成功。

## 验证
- `pnpm --filter @nuanyi/admin-web lint`
- `pnpm --filter @nuanyi/admin-web typecheck`
- `pnpm --filter @nuanyi/admin-web build`
- `git diff --check`

## 风险
- 当前仍依赖本地 interview adapter/mock 双态，真实 API 跟进动作和详情时间线接入后需替换。
