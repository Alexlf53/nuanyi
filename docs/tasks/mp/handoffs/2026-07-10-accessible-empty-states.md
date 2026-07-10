# MP-F02-F03-ACCESSIBLE-EMPTY-STATES-01

日期：2026-07-10

## 任务

小程序核心页面补无障碍语义、大字模式下的空态/错误态，提升演示稳定性。

## 改动范围

1. 公共状态和操作组件
   - `RuntimeState` 增加 `role="status"`、状态描述 aria-label，并给操作按钮补上下文 aria-label。
   - `BottomActionBar` 大字模式统一纵向排列，避免双按钮横排挤压。
2. 职位列表/详情
   - `JobListSection` 增加职位列表、加载更多、加载失败语义。
   - `JobCard` 增加可访问焦点语义，大字模式标题与薪资改为纵向排列。
   - 职位详情关键区块增加 region 语义，地图按钮补 aria-label，大字模式标题/薪资避免重叠。
3. 投递记录/详情
   - `RecordTabs` 增加 tablist/tab 语义和选中状态。
   - `RecordCard` 增加可点击卡片 aria-label，大字模式卡片头部纵向排列。
   - 记录页各分组增加 list 语义，面试空态增加 status 语义。
   - 投递详情状态来源、同步失败/提示增加 region/status 语义，重试按钮补 aria-label。
4. 我的页
   - 面试安排入口增加 button 语义和 aria-label。
   - 待办摘要卡增加 button 语义和 aria-label。
   - 常用功能宫格大字模式改为 2 列，标签允许换行。

## 验证

1. `pnpm --filter @nuanyi/mp typecheck`：通过。
2. `pnpm --filter @nuanyi/mp build`：通过；Sass legacy JS API 为既有 deprecation warning。
3. `git diff --check`：通过。

## Git 状态

分支：`feat/mp-accessible-empty-states`

提交：待提交。

## 风险和未完成

1. 本轮不改 API，不改数据源，不新增本地假职位、假投递或假消息。
2. 本轮未启动本地 dev server；已完成 typecheck 和 H5 build，未做真机/浏览器视觉截图验收。
