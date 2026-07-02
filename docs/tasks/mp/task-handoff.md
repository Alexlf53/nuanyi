# 小程序端开发交接

更新日期：2026-07-02

维护说明：本文经老梁做上下文瘦身，只保留当前有效摘要和完成门禁；小程序最终完成状态仍以小邓更新本文件后的 handoff 为准。

上下文优化说明：小程序 handoff 当前较短，暂不拆分独立快照；恢复时优先阅读“当前摘要”和“当前边界”，历史段落仅追溯时补读。

## 当前摘要

| 项目 | 状态 |
| --- | --- |
| 负责人 | 小邓 |
| 线程 ID | `019f0286-6058-78a2-be04-0bd68c196d1f` |
| 主目录 | `apps/mp` |
| 当前 worktree | `/Users/hada6/.codex/worktrees/44ee/MVP` |
| 当前分支 | `feat/mp-application-create-api-20260702` |
| 当前主线 | 小程序投递前置校验和投递创建 API 最小接入 |
| 当前任务 | `MP-APPLICATION-CREATE-API-01 投递 precheck/create 接入` |
| 任务状态 | 已接入：在投递校验页通过 adapter/mapper 调用 `POST /api/v1/miniapp/applications/precheck` 和 `POST /api/v1/miniapp/applications`，不展示平台线索池状态，未触碰 API/企业端/平台端/shared-kernel/root lockfile |
| 预览目录 | `/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin` |

## 当前边界

小邓负责 `apps/mp`，不改企业端、平台端、API 或公共底座。本轮 `MP-APPLICATION-CREATE-API-01` 只在已恢复的小程序基线上做投递前置校验和投递创建 API 最小接入，不做完整投递中心，不展示平台线索池状态，不 cherry-pick 旧切片。

小程序后续继续遵守：

1. 视觉采用 Figma `配色方案 3 / 通用简约版`。
2. 主 tab 仍为 `职位`、`记录`、`我的`，消息不是主 tab。
3. mock 数据集中在小程序 adapter，不散落页面。
4. 行业、学历、经验、残疾类别、职位状态、投递状态等公共字典不得页面硬编码。
5. 表单和状态必须有文字说明，不能只靠颜色表达。

## 最近负责人交接摘要

2026-07-01 本轮从本地 `main` 切出 `feat/mp-resume-current-main-20260701` 后检查发现，当前 `main` 的 `apps/mp` 只跟踪以下文件：

```text
apps/mp/env.d.ts
apps/mp/package.json
apps/mp/src/App.vue
apps/mp/tsconfig.json
```

`apps/mp/package.json` 当前仍是初始化占位脚本：

```text
lint: echo 'Mini program lint rules will be enabled after uni-app CLI integration.'
build: echo 'Mini program build pipeline will be added after base initialization.'
typecheck: vue-tsc --noEmit
```

当前 `main` 没有 `apps/mp/src/adapters`、`apps/mp/src/pages`、`pages.json`、`manifest.json`、`miniapp-resume-api.ts`、`miniapp-resume-mapper.ts` 或可生成微信小程序产物的 `build:mp-weixin` 脚本。因此不能在本轮“只做最小 resume adapter/page 接入”的边界内接入 `GET/PUT /api/v1/miniapp/resume/current`。

本长期工位里存在 `apps/mp/dist/build/mp-weixin` 和 `apps/mp/dist/build/h5`，但它们是上一刀 `MP-LONG-STATION-PREVIEW-BASELINE-01` 在旧小程序基线提交上生成的 ignored 本地产物；切到当前 `main` 后这些产物不属于 git 跟踪文件，也不能作为当前 `main` 可构建的证据。

## 当前风险

| 风险 | 处理 |
| --- | --- |
| 当前 `main` 小程序工程不完整 | 本轮不迁移旧整套工程，只记录阻断；需要老梁先把小程序 P0 基线以可审切片集成到 `main`。 |
| 旧简历切片依赖旧工程 | 不 cherry-pick `e4e5182/3e687d6/9063130`；这些提交会带来大量旧页面、adapter、fixture 依赖和冲突。 |
| 本地 `dist` 容易误导验收 | 当前 `dist` 是 ignored 旧产物；只有本分支重新跑出 `build:mp-weixin` 后才能作为微信开发者工具导入目录。 |
| shared-kernel/API 简历契约已在 `main` | 小程序接入必须等小程序工程基线进入 `main` 后，从 adapter 消费 `MiniappResumeDto.completion`，不在页面本地发明完成度状态。 |
| 平台线索池状态误入小程序 | 待分配/待跟进/跟进中/已完单是平台客服运营后台状态；小程序后续只展示求职者自己的投递成功、简历匹配状态和面试进展。 |
| 根 lockfile / workspace 构建审批变更 | 本轮恢复 uni-app 依赖后必须更新根 `pnpm-lock.yaml`；`pnpm-workspace.yaml` 新增三项 build script 审批 false，避免 pnpm 11 阻断非必要 install scripts。 |

## 完成前门禁

小邓声明完成前必须写回：

1. 本轮实际修改文件。
2. 是否触碰 shared-kernel、API、其他端。
3. `pnpm --filter @nuanyi/mp lint/typecheck/build` 或等价验证结果。
4. 微信开发者工具或真机截图验收结论。
5. 未完成事项、API 依赖和公共字典缺口。

测试地址或二维码给用户前，必须先确认小程序构建/预览服务可用，并说明需要的微信开发者工具操作。

## MP-RESUME-CURRENT-MAIN-01 基于当前 main 的小程序简历中心接入判断

更新日期：2026-07-01

### 1. 本轮目标

老梁派工要求在固定工位 `/Users/hada6/.codex/worktrees/44ee/MVP` 内，从当前本地 `main` 切分支 `feat/mp-resume-current-main-20260701`，基于当前 `main` 的小程序工程状态做最小简历中心接入/验证，并同步最新线索池/投递口径。

硬边界：

1. 不 cherry-pick 旧小程序简历提交。
2. 不整分支合旧预览基线。
3. 不写旧 worktree。
4. 不改 API、企业端、平台端、shared-kernel、根依赖或 lockfile。
5. 如果当前 `main` 没有完整小程序工程，只提交 handoff + 阻断说明。

### 2. 当前 main 小程序工程状态

已执行：

```bash
git status --short --branch
git switch -c feat/mp-resume-current-main-20260701 main
git ls-files apps/mp | sort
find apps/mp/src -maxdepth 4 -type f | sort
sed -n '1,220p' apps/mp/package.json
```

结论：

1. 当前分支从本地 `main` 创建；本轮继续前已合入本地 `main` 最新 `39a6adf docs(lead): record lead completion followups`。
2. `apps/mp` 当前 tracked 源码只有初始化骨架：`env.d.ts`、`package.json`、`src/App.vue`、`tsconfig.json`。
3. `apps/mp/package.json` 没有 `build:mp-weixin` 脚本；`lint` 和 `build` 均是 echo 占位。
4. 当前没有 resume 页面、adapter、request 封装、运行态配置、页面路由或 uni-app 小程序构建配置。
5. 当前 `App.vue` 仅验证 Vue 3、TypeScript 和 shared-kernel 示例常量引用，不是可接简历中心的页面骨架。

### 3. 为什么本轮不接入简历 API

API/shared-kernel 侧简历契约已经进入 `main`，可见：

```text
GET /api/v1/miniapp/resume/current
PUT /api/v1/miniapp/resume/current
packages/shared-kernel/src/contracts/index.ts 的 MiniappResumeDto / SaveMiniappResumeRequestDto
apps/api/src/modules/apps/miniapp/resume/*
```

但小程序当前 `main` 缺少承载这些契约的端内结构。若本轮强行添加 `miniapp-resume-api.ts` 和页面，就等于在初始化骨架上重新搭一套小程序工程；这会违反“不要复制旧整套工程”和“不要整分支合旧预览基线”的边界，也会把页面路由、请求层、运行态、样式和 mock 边界混在一个简历任务里。

因此本轮按派工第 3 条处理：当前 `main` 还没有完整小程序工程，只提交 handoff + 最小阻断说明。

### 3.1 最新线索池/投递口径

本轮已同步最新口径，后续小程序恢复开发时必须遵守：

1. 小程序只关心求职者自己的简历、投递记录、简历匹配状态和面试状态。
2. 平台投递线索池状态是平台客服运营后台状态，不在小程序展示，不由小程序驱动。
3. `待分配`、`待跟进`、`跟进中`、`已完单` 只用于平台线索池；即使投递后 API 生成平台线索，初始为待分配，小程序也只展示投递成功和自己的投递/面试进展。
4. 简历完成度、必填项和投递前置以 API/shared-kernel 返回为准；小程序不本地发明完成度、投递状态或线索状态机。
5. 投递前置只读取 API 返回的 `completion` / 缺失项；不得绕过 API，也不得用平台线索池状态反推求职者侧进度。

### 4. 旧切片取证

老梁点名的旧切片均依赖旧小程序工程：

```text
e4e5182 feat(mp): add resume center mock skeleton
3e687d6 feat(mp): prepare resume api adapter
9063130 feat(mp): align resume completion contract
```

取证结果：

1. `e4e5182` 新增/修改 `pages/resume/*`、`adapters/fixtures/*`、`mp-adapter.ts`、`mp-navigation.ts`、`pages.json`、`types/models.ts` 等 13 个文件。
2. `3e687d6` 依赖已存在的旧 adapter/request/config/page 结构，新增 `miniapp-resume-api.ts`、`miniapp-resume-mapper.ts` 和验证脚本。
3. `9063130` 继续修改旧 mapper、旧页面和旧投递校验页。

这些切片不能直接 cherry-pick 到当前 `main`，否则会把旧工程依赖一起拖进来或触发大量 modify/delete 冲突。

### 5. 验证结果

本轮已执行：

```bash
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
```

结果：

1. `pnpm --filter @nuanyi/mp lint`：命令退出 0，但当前脚本只是占位 echo：`Mini program lint rules will be enabled after uni-app CLI integration.`，不代表真实 lint。
2. `pnpm --filter @nuanyi/mp typecheck`：失败，`src/App.vue(2,62): error TS2307: Cannot find module '@nuanyi/shared-kernel' or its corresponding type declarations.`；复跑后结果一致。
3. `pnpm --filter @nuanyi/mp build`：命令退出 0，但当前脚本只是占位 echo：`Mini program build pipeline will be added after base initialization.`，不生成产物。
4. `pnpm --filter @nuanyi/mp build:mp-weixin`：失败，当前 `@nuanyi/mp` 没有 `build:mp-weixin` 脚本。
5. `apps/mp/dist/build/mp-weixin`：本长期工位目录下存在旧 ignored 产物，但不是当前 `main` 分支构建生成，不能作为验收目录。
6. `git diff --check`：本 handoff 更新后执行，结果见本轮回复。
7. 本轮为纯文档/handoff 更新，不影响运行时代码；按 handoff 协议属于允许不重启服务的情况。

### 6. 需要老梁先集成的基线清单

为了后续能做真正的 `MP-RESUME-CURRENT-MAIN-01` 代码接入，需要先把小程序工程基线以可审小切片合入 `main`。建议顺序：

1. 小程序工程脚本与 uni-app 构建基线：`package.json`、`manifest.json`、`pages.json`、`src` 目录结构、`build:mp-weixin`。
2. 小程序公共 request/config/adapter 边界：集中 `uni.request`，页面不直接请求 API。
3. 职位/记录/我的 P0 页面基线和运行态边界。
4. 简历中心页面骨架：`pages/resume/index.vue`、`pages/resume/edit.vue`、导航入口。
5. 在上述基线上，再按 shared-kernel/API 契约最小接入 `GET/PUT /api/v1/miniapp/resume/current`。
6. 投递记录/面试进展接入时，只消费求职者侧 application/interview 状态；平台 lead 状态只进入平台端 adapter 和页面。

不建议整合旧分支或直接 cherry-pick 旧简历切片；应从旧提交中按文件和语义拆小刀移植，避免跨端/旧工程冲突。

### 7. 触碰范围

本轮修改范围仅限：

```text
docs/tasks/mp/task-handoff.md
```

未触碰：

```text
apps/mp 源码
packages/shared-kernel
apps/api
apps/enterprise-web
apps/admin-web
根依赖
lockfile
Prisma schema
```

说明：`pnpm --filter @nuanyi/mp lint` 在当前工位同步了 ignored `node_modules` 依赖目录；未改 tracked 根依赖或 lockfile。

## MP-BASELINE-RESTORE-01 小程序工程基线恢复

更新日期：2026-07-02

### 1. 本轮目标

本轮解除 `MP-RESUME-CURRENT-MAIN-01` 的小程序 P0 阻断：把 `apps/mp` 从当前 `main` 的初始化骨架恢复为可构建 uni-app 小程序工程，为后续 `MP-RESUME-CURRENT-API-01` 在 adapter 层接入简历 API 做准备。

硬边界：

1. 不整分支 merge 旧小程序分支。
2. 不整目录覆盖旧 worktree。
3. 不接 `GET/PUT /api/v1/miniapp/resume/current`。
4. 不做完整简历中心。
5. 不改 API、企业端、平台端、shared-kernel 或 Prisma。

### 2. 迁移来源和切片

本轮只参考旧提交 `f028816 refactor(mp): retire local job mock data`，按文件语义恢复工程基线。选择该提交的原因：

1. 已包含 uni-app 构建脚本、`manifest.json`、`pages.json`、`main.ts`、基础样式和静态 tabBar 图标。
2. 已包含 `职位 / 记录 / 我的` 三个主 tab，消息是 `pages/messages/index` 普通页面，通过悬浮入口进入，不是 tab。
3. 已包含 `mp-config.ts`、`mp-request.ts`、`mp-adapter.ts` 等 request/config/adapter 边界；页面不直接散落 `uni.request`。
4. 尚未包含 `miniapp-resume-api.ts`、`miniapp-resume-mapper.ts`、`pages/resume/*` 或 `VITE_MP_RESUME_*`，不会提前接简历 API。

实际迁移的小切片：

```text
apps/mp/package.json
apps/mp/.eslintrc.cjs
apps/mp/index.html
apps/mp/tsconfig.json
apps/mp/vite.config.ts
apps/mp/src/App.vue
apps/mp/src/main.ts
apps/mp/src/manifest.json
apps/mp/src/pages.json
apps/mp/src/adapters/**
apps/mp/src/components/**
apps/mp/src/composables/**
apps/mp/src/pages/jobs/**
apps/mp/src/pages/records/**
apps/mp/src/pages/profile/**
apps/mp/src/pages/applications/**
apps/mp/src/pages/messages/**
apps/mp/src/static/tabbar/**
apps/mp/src/styles/**
apps/mp/src/types/**
apps/mp/scripts/verify-miniapp-*.ts
```

未迁移：

```text
apps/mp/src/pages/resume/**
apps/mp/src/adapters/miniapp-resume-api.ts
apps/mp/src/adapters/miniapp-resume-mapper.ts
apps/mp/pnpm-lock.yaml
apps/mp/pnpm-workspace.yaml
```

### 3. 边界检查

本轮已确认：

1. `rg "miniapp-resume|resume/current|VITE_MP_RESUME" apps/mp/src apps/mp/scripts apps/mp/dist/build/mp-weixin` 无结果。
2. `rg "待分配|待跟进|跟进中|已完单|leadStatus|DeliveryLead|线索" apps/mp/src apps/mp/scripts apps/mp/dist/build/mp-weixin` 无结果。
3. `uni.request` 只出现在 `apps/mp/src/adapters/mp-request.ts`。
4. `apps/mp/src/pages.json` 和构建产物 `app.json` 的 tabBar 只有 `职位`、`记录`、`我的`；`messages` 是普通页面，不是 tab。
5. 当前 mock/fixture 集中在 `apps/mp/src/adapters/fixtures` 和 `mp-fixture.ts`，没有散落到页面外作为正式状态机。

### 4. 根依赖和 workspace 说明

本轮恢复 uni-app 工程后，`apps/mp/package.json` 新增 `@dcloudio/*`、`vite`、`sass`、`eslint` 等构建依赖，因此必须更新根 `pnpm-lock.yaml`，否则 CI/其他 worktree 无法复现小程序构建。

`pnpm --filter @nuanyi/mp lint` 首次运行时，pnpm 11 自动在 `pnpm-workspace.yaml` 写入 `@parcel/watcher`、`core-js`、`core-js-pure` 的 build-script 审批占位并阻断命令。本轮将三项显式设为 `false`，保留既有 `@prisma/client`、`@prisma/engines`、`esbuild`、`prisma`、`sharp` 为 `true`，用于避免非必要 install scripts 交互阻断。

### 5. 验证

本轮已执行：

```bash
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
test -d apps/mp/dist/build/mp-weixin
rg -n "miniapp-resume|resume/current|VITE_MP_RESUME|待分配|待跟进|跟进中|已完单|leadStatus|DeliveryLead|线索" apps/mp/src apps/mp/scripts apps/mp/dist/build/mp-weixin
rg -n "uni\\.request|pages/messages|tabBar|\"text\": \"职位\"|\"text\": \"记录\"|\"text\": \"我的\"|build:mp-weixin" apps/mp/src apps/mp/package.json apps/mp/dist/build/mp-weixin/app.json
```

结果：

1. `pnpm --filter @nuanyi/mp lint`：通过。
2. `pnpm --filter @nuanyi/mp typecheck`：通过。
3. `pnpm --filter @nuanyi/mp build`：通过；仍有 uni 统计 2.0 和 Sass legacy JS API 非阻断提示。
4. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；仍有 uni 统计 2.0 和 Sass legacy JS API 非阻断提示。
5. `apps/mp/dist/build/mp-weixin` 已由本分支本次构建生成，包含 `app.json`、`project.config.json`、`adapters/*`、`components/*` 等微信预览产物。
6. 边界扫描确认没有简历 API、平台线索池状态词进入小程序源码或产物。

预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

### 6. 触碰范围

本轮修改：

```text
apps/mp/**
pnpm-lock.yaml
pnpm-workspace.yaml
docs/tasks/mp/task-handoff.md
```

未触碰：

```text
apps/api
apps/enterprise-web
apps/admin-web
packages/shared-kernel
Prisma schema
```

### 7. 剩余任务和风险

1. 后续 `MP-RESUME-CURRENT-API-01` 再接 `GET/PUT /api/v1/miniapp/resume/current`，落点应在 adapter/mapper 层，不直接在页面请求。
2. 简历完成度、缺失项、投递前置必须继续消费 API/shared-kernel 返回，不在小程序本地发明状态机。
3. 当前职位 API adapter 已恢复，但真实 API 联调和微信开发者工具人工点击验收不属于本刀。
4. 记录页仍是 P0 mock；后续投递/面试记录接入时只展示求职者侧进展，不展示平台线索池状态。
5. 本轮改了构建配置和页面资源；完成 commit 后如需要给用户测试，应导入本轮预览目录到微信开发者工具重新编译。

## MP-RESUME-CURRENT-API-01 当前简历 API 接入

更新日期：2026-07-02

### 1. 本轮目标

本轮基于上一刀 `MP-BASELINE-RESTORE-01` 的 clean HEAD `5e96688 feat(mp): restore miniapp baseline`，从 `feat/mp-baseline-restore-20260702` 切出 `feat/mp-resume-current-api-20260702`，在已恢复的小程序工程基线上最小接入当前简历 API：

```text
GET /api/v1/miniapp/resume/current
PUT /api/v1/miniapp/resume/current
```

边界：

1. 不 cherry-pick 旧小程序简历切片，不整目录覆盖旧 worktree。
2. 不改 API、企业端、平台端、shared-kernel、Prisma、根依赖或 lockfile。
3. 页面不直接散落 `uni.request`，请求集中在 `apps/mp/src/adapters/mp-request.ts` 和简历 adapter。
4. 简历完成度、缺失项只消费 API/shared-kernel 返回的 `completion`，小程序不本地发明状态机。
5. 平台线索池状态 `pending_assignment`、`pending_follow`、`following`、`completed` 及其中文展示不进入小程序页面。

### 2. 实际改动

本轮新增/修改：

```text
apps/mp/src/adapters/miniapp-resume-api.ts
apps/mp/src/adapters/miniapp-resume-mapper.ts
apps/mp/src/adapters/mp-adapter.ts
apps/mp/src/adapters/mp-navigation.ts
apps/mp/src/adapters/mp-request.ts
apps/mp/src/adapters/fixtures/profile.fixture.ts
apps/mp/src/pages/resume/index.vue
apps/mp/src/pages.json
apps/mp/src/types/models.ts
apps/mp/scripts/verify-miniapp-resume-api-mapper.ts
apps/mp/scripts/verify-miniapp-resume-api-source.ts
docs/tasks/mp/task-handoff.md
```

功能说明：

1. 新增 `miniapp-resume-api.ts`：封装 `GET/PUT /api/v1/miniapp/resume/current`。
2. 新增 `miniapp-resume-mapper.ts`：将 API 的 `MiniappResumeDto` 兼容映射为小程序 `ResumeCenterViewModel`，优先使用 `completion.score` / `completion.missingItems`，仅兼容旧字段 `completenessScore` / `missingRequiredFields`。
3. `mp-request.ts` 支持 `PUT` 和 JSON 对象 payload，仍是页面请求的唯一 `uni.request` 集中点。
4. `pages/resume/index.vue` 新增最小在线简历页：展示完成度、缺失项、基础信息、求职期望、经历数量和附件数量；支持保存姓名、手机号两个最小字段。
5. `profile.fixture.ts` 将“在线简历”入口从 toast 改为 `pages/resume/index`，主 tab 仍保持 `职位 / 记录 / 我的`。

### 3. shared-kernel 类型消费说明

API/shared-kernel 当前契约已存在：

```text
MiniappResumeDto
SaveMiniappResumeRequestDto
ResumeCompletionDto
```

本轮没有在 `apps/mp/package.json` 增加 `@nuanyi/shared-kernel` 依赖，也没有改根 lockfile。原因是老梁本刀明确边界为不改根依赖或 lockfile；当前 `@nuanyi/mp` 的 package 依赖中没有 shared-kernel，直接 type import 会要求补依赖并触碰 lockfile。

因此本轮在 `miniapp-resume-mapper.ts` 内定义了与 shared-kernel 当前字段对齐的兼容类型，并用验证脚本锁定：

1. mapper 必须读取 `completion.score` / `completion.missingItems`。
2. 保存 payload 只发送 `SaveMiniappResumeRequestDto` 对齐的 `basicInfo` 最小字段。
3. 页面不得直接调用 `uni.request`。

后续如允许调整依赖，可把 adapter 内兼容类型替换为 `@nuanyi/shared-kernel` 的 type-only import。

### 4. 公共底座和业务边界

本轮没有新增或修改共享状态、权限、日志、字典或跨端 DTO 契约，只消费既有 API/shared-kernel 简历契约。

已检查并遵守：

1. 简历完成度和缺失项来自 API 返回的 `completion`。
2. 小程序不展示、不驱动平台线索池状态。
3. 投递前置页未在本轮修改；后续接入时也必须读取 API 返回的 completion/缺失项，不绕过 API。
4. mock/fixture 未散落到简历页面；简历页面只通过 adapter 加载和保存。

### 5. 验证

本轮已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-resume-api-mapper.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-resume-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-mapper.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-source.ts
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
test -d apps/mp/dist/build/mp-weixin
stat -f '%Sm %N' -t '%Y-%m-%d %H:%M:%S' apps/mp/dist/build/mp-weixin apps/mp/dist/build/mp-weixin/app.json apps/mp/dist/build/mp-weixin/pages/resume/index.js
rg -n "uni\\.request" apps/mp/src apps/mp/scripts
rg -n "pending_assignment|pending_follow|following|completed|待分配|待跟进|跟进中|已完单" apps/mp/src apps/mp/scripts
```

结果：

1. 新增简历 mapper/source 验证：通过。
2. 既有职位 mapper/source 验证：通过。
3. `pnpm --filter @nuanyi/mp lint`：通过。
4. `pnpm --filter @nuanyi/mp typecheck`：通过。
5. `pnpm --filter @nuanyi/mp build`：通过；仍有 uni 统计 2.0 和 Sass legacy JS API 非阻断提示。
6. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；仍有 uni 统计 2.0 和 Sass legacy JS API 非阻断提示。
7. `git diff --check`：通过。
8. `apps/mp/dist/build/mp-weixin` 已由本分支本次构建生成；关键产物时间为 `2026-07-02 09:54:08`，包含 `pages/resume/index.js`。
9. `uni.request` 只出现在 `apps/mp/src/adapters/mp-request.ts`；验证脚本里的正则只用于防回归。
10. 平台线索池状态词未出现在小程序源码页面/adapter，验证脚本里的禁止正则除外。

预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

### 6. 触碰范围

本轮修改范围：

```text
apps/mp/**
docs/tasks/mp/task-handoff.md
```

未触碰：

```text
apps/api
apps/enterprise-web
apps/admin-web
packages/shared-kernel
pnpm-lock.yaml
pnpm-workspace.yaml
Prisma schema
```

### 7. 剩余风险和后续任务

1. 本轮未做微信开发者工具人工点击验收；已生成可导入预览目录，后续验收应打开本工位的 `apps/mp/dist/build/mp-weixin`。
2. `@nuanyi/mp` 暂未直接依赖 `@nuanyi/shared-kernel`，adapter 内保留兼容类型；后续若允许改依赖，可替换为 shared-kernel type-only import。
3. 当前简历页只做最小读写，不包含完整经历、附件上传、求职期望编辑和投递前置联动。
4. 真实 API 需要小程序登录态或请求头 `x-miniapp-session-user-id` 等环境配合；本轮只接 adapter 路径和构建验证，没有启动 API 联调。
5. 记录页仍是 P0 mock；后续投递/面试进展接入时继续只展示求职者侧进展，不展示平台客服线索池状态。

## MP-APPLICATION-CREATE-API-01 投递 precheck/create 接入

更新日期：2026-07-02

### 1. 本轮目标

本轮基于上一刀 `MP-RESUME-CURRENT-API-01` 的 clean HEAD `9ecb053 feat(mp): connect current resume api`，从 `feat/mp-resume-current-api-20260702` 切出 `feat/mp-application-create-api-20260702`，在小程序端最小接入职位投递前置校验和投递创建 API：

```text
POST /api/v1/miniapp/applications/precheck
POST /api/v1/miniapp/applications
```

边界：

1. 不 cherry-pick 旧切片，不从旧 worktree 拿整目录。
2. 不改 API、企业端、平台端、shared-kernel、Prisma、根依赖或 lockfile。
3. 页面不直接散落 `uni.request`，请求集中在 `apps/mp/src/adapters/mp-request.ts` 和投递 adapter。
4. 投递前置以 API 返回的 `canApply`、`blockReasons`、`resumeCompletion`、`existingApplicationId` 为准，小程序不本地发明阻断状态机。
5. 投递成功页只展示投递成功、职位/企业摘要、简历快照完成度；不展示、不驱动平台线索池状态。

### 2. 实际改动

本轮新增/修改：

```text
apps/mp/src/adapters/miniapp-application-api.ts
apps/mp/src/adapters/miniapp-application-mapper.ts
apps/mp/src/adapters/mp-adapter.ts
apps/mp/src/adapters/mp-request.ts
apps/mp/src/pages/applications/check.vue
apps/mp/src/types/models.ts
apps/mp/scripts/verify-miniapp-application-api-mapper.ts
apps/mp/scripts/verify-miniapp-application-api-source.ts
docs/tasks/mp/task-handoff.md
```

功能说明：

1. 新增 `miniapp-application-api.ts`：封装 `POST /api/v1/miniapp/applications/precheck` 和 `POST /api/v1/miniapp/applications`。
2. 新增 `miniapp-application-mapper.ts`：将 API precheck/create 结果映射为小程序投递校验/投递成功 view model。
3. `mp-request.ts` 支持 `POST`，继续保持 `uni.request` 集中在 request 层。
4. `pages/applications/check.vue` 从旧的字段矩阵占位页改为真实 API 流程：进入页面先 precheck，可投递时执行 create；简历不完整时引导到上一刀新增的 `pages/resume/index`；重复投递时进入已有投递详情。
5. 阻断原因短中文映射为：职位不存在、职位已下架、简历不完整、已投递。

### 3. 公共底座和业务边界

本轮没有新增或修改共享状态、权限、日志、字典或跨端 DTO 契约，只消费既有 API/shared-kernel 投递契约。

已检查并遵守：

1. `canApply`、`blockReasons`、`resumeCompletion`、`existingApplicationId` 由 API 返回并经 adapter 映射。
2. 小程序不展示 API create 结果中的 `leadStatus` / `leadId`；view model 故意不暴露平台线索字段。
3. 页面未出现 `pending_assignment`、`pending_follow`、`following`、`completed` 及其中文平台线索池状态。
4. 投递成功只展示求职者侧结果：投递成功、职位/企业摘要、简历快照完成度。

### 4. shared-kernel 类型消费说明

与上一刀一致，本轮没有给 `@nuanyi/mp` 增加 `@nuanyi/shared-kernel` 依赖，也没有改根 lockfile。原因是老梁本刀明确边界为不改根依赖或 lockfile；当前 `@nuanyi/mp` package 仍未声明 shared-kernel 依赖。

因此本轮在 `miniapp-application-mapper.ts` 内定义了与 shared-kernel 当前字段对齐的兼容类型，并用验证脚本锁定：

1. mapper 必须消费 `resumeCompletion`。
2. mapper 必须保留 `existingApplicationId` 供重复投递跳转。
3. create view model 不暴露 `leadStatus` / `leadId`。
4. 页面不得直接调用 `uni.request`。

### 5. 验证

本轮已执行：

```bash
node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-api-mapper.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-application-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-resume-api-mapper.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-resume-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-mapper.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-job-api-source.ts
node --experimental-strip-types apps/mp/scripts/verify-miniapp-request-boundary.ts
pnpm --filter @nuanyi/mp lint
pnpm --filter @nuanyi/mp typecheck
pnpm --filter @nuanyi/mp build
pnpm --filter @nuanyi/mp build:mp-weixin
git diff --check
test -d apps/mp/dist/build/mp-weixin
stat -f '%Sm %N' -t '%Y-%m-%d %H:%M:%S' apps/mp/dist/build/mp-weixin apps/mp/dist/build/mp-weixin/app.json apps/mp/dist/build/mp-weixin/pages/applications/check.js
rg -n "uni\\.request" apps/mp/src
rg -n "pending_assignment|pending_follow|following|completed|待分配|待跟进|跟进中|已完单" apps/mp/src
```

结果：

1. 新增投递 mapper/source 验证：通过。
2. 既有简历、职位、request 边界验证：通过。
3. `pnpm --filter @nuanyi/mp lint`：通过。
4. `pnpm --filter @nuanyi/mp typecheck`：通过。
5. `pnpm --filter @nuanyi/mp build`：通过；仍有 uni 统计 2.0 和 Sass legacy JS API 非阻断提示。
6. `pnpm --filter @nuanyi/mp build:mp-weixin`：通过；仍有 uni 统计 2.0 和 Sass legacy JS API 非阻断提示。
7. `git diff --check`：通过。
8. `apps/mp/dist/build/mp-weixin` 已由本分支本次构建生成；关键产物时间为 `2026-07-02 10:05:00`，包含 `adapters/miniapp-application-api.js`、`adapters/miniapp-application-mapper.js`、`pages/applications/check.js`。
9. `uni.request` 只出现在 `apps/mp/src/adapters/mp-request.ts`。
10. 平台线索池状态词未出现在 `apps/mp/src`。

预览目录：

```text
/Users/hada6/.codex/worktrees/44ee/MVP/apps/mp/dist/build/mp-weixin
```

### 6. 触碰范围

本轮修改范围：

```text
apps/mp/**
docs/tasks/mp/task-handoff.md
```

未触碰：

```text
apps/api
apps/enterprise-web
apps/admin-web
packages/shared-kernel
pnpm-lock.yaml
pnpm-workspace.yaml
Prisma schema
```

### 7. 剩余风险和后续任务

1. 本轮未做微信开发者工具人工点击验收；已生成可导入预览目录，后续验收应打开本工位的 `apps/mp/dist/build/mp-weixin`。
2. 真实 API 需要小程序登录态或请求头 `x-miniapp-session-user-id` 等环境配合；本轮只接 adapter 路径和构建验证，没有启动 API 联调。
3. 当前投递成功后仍依赖记录页 P0 mock；后续投递/面试进展接入时继续只展示求职者侧进展，不展示平台客服线索池状态。
4. `@nuanyi/mp` 暂未直接依赖 `@nuanyi/shared-kernel`，adapter 内保留兼容类型；后续若允许改依赖，可替换为 shared-kernel type-only import。
