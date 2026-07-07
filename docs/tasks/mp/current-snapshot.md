# 小程序当前快照

更新日期：2026-07-07

- 当前主仓：`main` 已合入小程序职位可见性修复、职位排序改直出、企业/API 职位发布可见性切片；本轮在独立分支修小程序职位首页 UI/刷新。
- 当前分支：`fix/mp-weixin-preview-devtools-subpackages-20260707`。
- 最近完成任务 1：`MP-WEIXIN-PREVIEW-DEVTOOLS-SUBPACKAGES-COMPAT-01`；修复微信开发者工具热更新/启动链路仍报 `Cannot read property 'subPackages' of undefined` 的预览配置兼容问题。
- 最近完成任务 2：`MP-JOB-HOME-SEARCH-BAR-NO-EXPECTATION-ENTRY-01`；职位页移除“求职期望”入口，只保留“我的”里的求职期望功能；搜索图标改成位于 `全部/附近/最新` 下方的完整搜索栏，并补职位 tab `onShow` 刷新。
- 当前 API 事实：本地 `http://127.0.0.1:3001/api/v1/miniapp/jobs?page=1&pageSize=50` 返回用户新建职位 `萨达`，`jobId=job-2`，`status=published`，`publishedAt=2026-07-07T06:51:53.800Z`。
- 行为边界：本轮只改小程序微信预览配置 normalize/verify 脚本和 docs；不改 API/shared-kernel/企业端/平台端，不新增状态、权限、DTO，不删除求职期望页面/adapter/“我的”入口。
- 验证结果：`@nuanyi/mp build:mp-weixin` 通过；生成产物 `app.json` 含 `subPackages: []` 与 `subpackages: []`，`project.config.json` / `project.private.config.json` 均含默认启动页 `pages/jobs/index`。Sass legacy JS API warning 为既有非阻断。预览目录：`/Users/hada6/.codex/worktrees/mp-weixin-preview-devtools-subpackages-20260707/apps/mp/dist/build/mp-weixin`。
