# 暖益 MVP Agent 交接说明

版本：v1.2  
更新日期：2026-06-29  
适用范围：当前暖益 MVP 仓库，以及后续从本文档资料仓库扩展出来的小程序、企业端、平台端、后端工程。

## 1. 先读这个

本仓库当前主要是暖益 MVP 的产品、设计、技术方案和参考资料，不是已经完整落地的代码 monorepo。后续 agent 接手时，必须先以当前文件系统为准，不要直接假设 `apps/`、`packages/`、后端工程或 CI 已经存在。

当前产品方向已经比较明确：暖益是面向残疾人就业招聘的三端产品，核心不是公益展示，而是真实招聘闭环。

- 残疾人端：微信小程序，负责登录、找职位、维护简历和认证资料、投递、查看记录和消息。
- 企业端：Web 工作台，负责企业认证、职位发布、简历处理、面试邀请和账号权限。
- 平台端：Web 管理台，负责审核、投递线索、客服跟进、企业催办、代录状态、风控和权限。
- 后端：建议用模块化单体承接三端，不做微服务。

## 2. 当前仓库状态

重要：截至 2026-06-26，本地仓库已完成 Git 初始化和 GitHub 认证配置，但远端仓库是否已创建，需要接手时重新执行 `git remote -v` 确认。

已知状态：

- Git 分支：`main`。
- 已有初始化提交：`chore: initialize github project`。
- GitHub CLI 已安装并登录账号：`53Alexlf`。
- SSH 到 GitHub 已验证通过。
- 本仓库当前可能存在未提交或未跟踪资料，例如 `docs/prd/`、`docs/tech/`、`docs/superpowers/`、`PRODUCT.md`、`.agents/`、`.codex/`，接手前必须先看 `git status --short --branch`。

不要随意清理未跟踪文件。它们很可能是用户或前序 agent 刚产出的项目资料。

## 3. 推荐阅读顺序

新 agent 接手后，按这个顺序读，不要跳：

1. `README.md`：仓库总览。
2. `AGENTS.md`：仓库级硬约束，尤其是公共底座与禁止批量删除规则。
3. `docs/architecture/public-foundation.md`：公共底座长期入口。
4. `docs/checklists/public-foundation-adoption.md`：判断任务是否必须接入公共底座。
5. `packages/shared-kernel/README.md`：共享契约包目标说明。
6. `PRODUCT.md`：产品定位、目标用户、品牌语气和设计原则。
7. `docs/prd/2026-06-25-暖益小程序端MVP-PRD.md`：小程序端完整需求。
8. `docs/prd/2026-06-25-暖益企业端MVP-PRD.md`：企业端完整需求。
9. `docs/prd/2026-06-25-暖益平台端MVP-PRD.md`：平台端完整需求。
10. `docs/tech/2026-06-25-暖益MVP技术方案.md`：技术栈、模块边界、状态枚举、数据模型方向。
11. `docs/tech/2026-06-26-暖益MVP任务拆解.md`：开发任务依赖顺序。
12. `DESIGN.md`：小程序 UI/UX 规范。
13. `CONTRIBUTING.md`：分支、提交、文件管理约定。

辅助资料：

- `暖益MVP需求清单-确认版.xlsx`：需求清单原始表。
- `小程序MVP.xmind`：小程序思维导图。
- `boss直聘功能参考/`：招聘产品界面参考截图。

## 4. 产品口径

后续讨论和实现都应守住这些结论：

- 暖益是招聘工具，不是公益宣传页。
- 小程序只有三个主 tab：`职位`、`记录`、`我的`。
- `消息`不是主 tab，而是固定右下角悬浮入口。
- 职位列表内整卡点击进入详情，不放“查看详情”和“投递简历”双按钮。
- 投递动作只在职位详情页完成。
- 用户正式投递前必须满足：实名认证完成、残疾证平台审核通过、职位可投递、未重复投递。在线简历完整度仅用于提示和投递快照展示，不作为投递阻断条件。
- 用户只有一份在线简历；投递交付的是在线简历快照。
- 附件简历 P0 只做上传、查看、删除；解析附件生成在线简历草稿是 P1。
- 用户只维护一个住址；附近职位按职位工作地址到用户住址距离排序。
- 企业新增或编辑职位都必须走平台审核；已上架职位编辑后不能绕过审核。
- 每条成功投递自动生成平台投递线索。
- 平台客服可代录状态，但必须保留来源、原因、沟通对象、操作人、时间和前后状态。

## 5. 设计与无障碍底线

暖益面向残疾人就业场景，无障碍是基础要求。

小程序视觉方向：

- 清爽、可信、高密度、低噪音、招聘感。
- 浅灰页面背景 + 白色职位卡 + 深色文字 + 青绿色重点。
- 不做公益海报感、大渐变、多色标签、复杂插画或悬浮胶囊 tabBar。
- 薪资是职位列表的最强视觉强调，使用 `#0B9EA2`。
- 状态不能只靠颜色表达，必须有文字。
- 表单输入必须有常驻 label。
- 触控热区不小于 `88rpx × 88rpx`。
- 页面底部预留空间，避免原生 tabBar 或悬浮按钮遮挡内容。

Figma 原型验收要求：

- 每次生成、修改或输出 Figma 原型图后，必须截图验收。
- 不能只看代码或节点属性判断完成。
- 截图重点检查视觉居中、元素重叠、遮挡、穿插、贴边过近、文本溢出、按钮文字放不下、导航/卡片/表单/弹窗对齐不稳定。
- 如果截图里有明显布局问题，必须继续调整并重新截图，直到无明显错位、重叠或破损。

## 5.1 Web 登录页与视觉页开发门禁

企业端和平台端登录页属于后台产品门面，不允许靠“先做一版再凭感觉改”的方式推进。2026-06-29 企业端、平台端登录页均出现多轮返工，根因不是单个 CSS 写错，而是开工前没有把截图约束、删除项、素材、布局指标和验收标准清单化。

后续企业端、平台端凡是开发登录页、注册页、重置密码页、首页壳、核心视觉页，必须先执行以下流程：

1. 先读对应 PRD、`docs/lead/web-admin-ui-quality-gate.md` 和 `docs/lead/code-comment-guidelines.md`。
2. 从用户截图或参考图中提取“必须保留”和“必须删除”清单，写进任务说明或最终回报后再改代码。
3. 明确素材来源和落点：用户给的插画、Logo、头像必须复制到本端 `public/` 下的明确路径，不允许页面引用临时剪贴板路径。
4. 明确布局指标：桌面端左右比例、登录卡宽度、右边距、插画宽度、标题和标签间距、1440/1920 视口下是否溢出、移动端是否单列。
5. 明确禁止项：不新增营销模块、轮播、数据大屏、无需求说明卡；用户要求删除的文案、标签、提示框、角色说明必须用 `rg` 扫描确认无残留。
6. 表单必须使用 Ant Design `Form/Input/Button`，保留常驻 label、错误提示和键盘可访问性；不允许自造假表单。
7. 登录 redirect 必须做站内白名单：只允许 `/...` 且拒绝 `//...`，非法值统一回退默认站内页面。即使是 P0 mock 登录，也不能留下开放跳转模板。
8. 登录、注册、重置密码、短信登录、验证码倒计时和验证码拦截后续应抽象为可配置账号入口能力，例如 `AuthEntryLayout`、`PasswordLoginForm`、`SmsLoginForm`、`ResetPasswordForm`、`useSmsCodeCooldown`、`useCaptchaGuard`。端差异通过品牌文案、插画、默认跳转、角色说明和 API endpoint 配置解决。
9. 收尾必须运行本端 `typecheck`、`lint`、`build` 和 Ant Design CLI lint；UI 任务还必须做浏览器验收，至少覆盖桌面视口和可执行的登录跳转。
10. 完成前必须在最终回报中写清改动、验证、风险、未完成事项和 git 状态。
11. 如用户连续两轮以上指出同类视觉问题，端会话必须先暂停继续调 CSS，追加一段简短复盘到 handoff：错因、反复原因、下次防止措施，再继续整改。
12. 提交时只 stage 本轮相关文件。不得把历史 dirty 的 shared-kernel、lockfile、根依赖、其他端代码或无关页面混进登录页提交。
13. commit 后如果改动影响正在验收的页面、API、路由、代理、环境变量、构建配置或样式资源，负责人必须主动重启对应本地服务并检查目标页面 HTTP 200 或 API health。只有纯文档、纯测试、纯类型声明且不需要页面/API 验收的改动，才可以说明“无需重启”。不要让用户每次再提醒重启。

组长巡检时必须检查：

1. handoff 是否记录截图约束、删除项、素材路径、验证命令和风险。
2. 代码是否仍有被要求删除的隐藏文案或提示。
3. redirect 是否有站内白名单。
4. AntD 表单和浏览器验收是否真实执行。
5. commit 是否只包含本轮相关文件。

## 6. 技术方向

推荐技术栈以 `docs/tech/2026-06-25-暖益MVP技术方案.md` 为准：

- 小程序：uni-app + Vue 3 + TypeScript。
- 企业端 Web：Next.js + React + TypeScript + Ant Design。
- 平台端 Web：Next.js + React + TypeScript + Ant Design。
- 后端：NestJS + TypeScript。
- ORM：Prisma。
- 数据库：PostgreSQL 16。
- 缓存/轻队列：Redis。
- 文件存储：阿里云 OSS。
- 短信：阿里云短信。
- 实名/企业认证：阿里云认证类接口。
- 地图/地理编码：腾讯位置服务或高德地图。
- 部署：Docker Compose 起步。

MVP 不建议使用：

- 微服务。
- Elasticsearch。
- Kafka 或 RabbitMQ。
- GraphQL。
- Kubernetes。
- 复杂 BI 数仓。

技术原则：

- 后端做模块化单体，模块边界要清楚。
- 三端只依赖 API 契约，不共享数据库。
- 公共底座是默认路径，先读 `docs/architecture/public-foundation.md` 和 `docs/checklists/public-foundation-adoption.md`。
- 状态枚举、状态文案映射、权限编码、DTO 类型优先沉淀到 `packages/shared-kernel`。
- 审核、职位、投递、面试、线索、消息、风控规则优先进入后端 `domain` 层。
- 登录、权限、审计、文件、字典、系统配置、待办优先进入后端 `foundation` 层。
- 前端不要拼状态机。
- 一个业务动作只能有一个主写入口。
- `messages` 只能消费业务结果，不能反向驱动业务状态。
- 操作日志只记录，不能承载业务判断。

## 7. 未来代码仓库建议结构

如果后续要正式搭工程，建议按任务拆解中的 A01 初始化为 monorepo：

```text
.
├── apps/
│   ├── mp/                 # 残疾人端 uni-app 小程序
│   ├── enterprise-web/     # 企业端 Web
│   ├── admin-web/          # 平台管理端 Web
│   └── api/                # NestJS API
├── packages/
│   └── shared-kernel/      # 共享枚举、DTO、权限编码、状态文案映射
├── docs/
│   ├── prd/                # PRD
│   ├── tech/               # 技术方案、任务拆解
│   └── superpowers/        # agent 产出的设计说明和计划
├── boss直聘功能参考/        # 招聘产品参考图
├── README.md
├── DESIGN.md
├── PRODUCT.md
├── CONTRIBUTING.md
└── agent.md
```

当前仓库未必已经有这些工程目录。创建前先确认用户目标和当前工作区状态。

## 8. 后续开发优先级

建议按 `docs/tech/2026-06-26-暖益MVP任务拆解.md` 的依赖顺序推进：

1. A01 公共工程初始化。
2. A02 数据库初始化与迁移基线。
3. A03 通用枚举与契约。
4. A04 文件上传底座。
5. A05 RBAC 底座。
6. A06 操作日志底座。
7. B 组认证与账号。
8. C 组招聘供给侧。
9. D 组求职投递主链路。
10. E 组平台运营闭环。
11. F 组收尾与上线准备。

如果用户只要求继续做原型或文档，不要提前搭工程。

## 9. 任务上下文机制

`main` 只保留稳定工程资产，不再追踪会话运行态任务文档。

### 9.1 main 中保留什么

1. 已落地功能依赖的接口契约、测试说明、迁移说明。
2. 稳定产品 / 技术决策。
3. 后续开发确实依赖的架构、公共底座、字段、验收口径、运行手册。
4. README、AGENTS、ADR、PRD、公共底座设计。

### 9.2 main 中不保留什么

以下内容属于过程态，不合回 `main`：

1. `current-task.json`
2. `current-snapshot.md`
3. `task-handoff.md`
4. `docs/tasks/*/handoffs/*.md`
5. 临时派工列表、CR 队列、组长 dashboard、会话流水账

### 9.3 执行规则

每次开始任务前：

1. 先读稳定入口：`README.md`、`AGENTS.md`、本文件。
2. 再读运行态任务入口，统一位于 `/Users/hada6/Desktop/工作/暖益/MVP-process-docs/docs/tasks/<端>/`：`current-snapshot.md`、`current-task.json`、`task-handoff.md`。端目录分别为 `api`、`enterprise-web`、`admin-web`、`mp`。
3. 再读目标源码、测试、接口契约或运行手册。
4. 涉及公共规则时再读公共底座、ADR、PRD 对应章节。

主目录 `/Users/hada6/Desktop/工作/暖益/MVP` 是 `main`，不得在其中恢复、创建或提交运行态任务文档；任务状态缺失时向组长报告，不得自行补造。

每次结束任务后：

1. 在最终回复中写清 `STATUS / FILES / TEST / NEXT / RISK`。
2. 如本轮已 commit 且不是纯文档/纯测试/纯类型声明，主动重启受影响服务；前端检查目标页面 HTTP 200，API 检查 `/api/v1/health` 或目标接口。
3. 将 handoff 写入 `/Users/hada6/Desktop/工作/暖益/MVP-process-docs/docs/tasks/<端>/`，不合回 `main`。
4. 只把稳定结论沉淀到 ADR、架构文档、runbook、contract test 或 README。

### 9.4 任务文档边界

不要把任务文档写成：

- 长篇设计稿副本
- 每日周报
- 文件改动流水账
- 含糊的“继续开发”备注

要写成能直接接手的交接材料。

## 10. 工作习惯

每次开始前先执行：

```bash
git status --short --branch
git remote -v
```

如果有未提交或未跟踪文件：

- 先判断是否与当前任务相关。
- 不要擅自删除、覆盖、格式化无关文件。
- 不要用 `git reset --hard`、`git checkout -- <file>`、`rm -rf`。

提交建议：

```text
docs: update mvp handoff guide
docs: add enterprise prd
feat: scaffold monorepo apps
fix: correct application status mapping
chore: configure github templates
```

注释规范：

- 后续产出的代码必须带简洁易懂的中文注释，保证后续程序员和 agent 能快速看懂。
- 代码注释使用中文。
- 注释优先解释业务规则、状态流转、字段含义、兜底逻辑和“为什么这样做”，不要解释语法。
- 审核、认证、投递、面试、风控、权限判断、状态流转、默认头像/logo 兜底、异常分支都必须写清楚业务意图。
- 注释要简洁，不要把每一行代码都翻译一遍；避免“给变量赋值”“调用函数”这类废话注释。
- 不留下没有负责人、原因或后续路径的 `TODO`、`FIXME`。

## 11. 验证要求

当前是资料仓库时：

- 修改 Markdown 后，至少检查标题层级、链接路径、日期、术语一致性。
- 修改 Mermaid 图后，尽量确认语法可渲染。
- 修改需求范围时，说明对 P0/P1/P2 的影响。

未来进入代码阶段后：

- 修改小程序：检查页面结构、无障碍、文本溢出、tabBar 避让和关键流程。
- 修改企业端：执行相关 lint、typecheck，检查表格、表单、抽屉和权限态。
- 修改平台端：执行相关 lint、typecheck，检查审核、代录、日志和权限态。
- 修改共享枚举：三端和后端都要跟着 typecheck。
- 修改构建配置或依赖：执行相关 build。

如果验证不能执行，交付说明必须写清楚原因和残余风险。

## 12. GitHub 与发布交接

本机已经配置：

- `gh auth status` 应显示账号 `53Alexlf` 已登录。
- Git 协议为 SSH。
- `ssh -T git@github.com` 应返回认证成功但无 shell access。

如果还没有远端仓库，可在项目根目录执行：

```bash
gh repo create nuanyi-mvp --private --source . --remote origin --push
```

执行前先检查：

```bash
git status --short --branch
git remote -v
```

不要在有不明未跟踪文件时直接 `git add .` 并推送；先确认哪些资料应该进入仓库。

## 13. 给下一位 Agent 的一句话

这个项目最容易跑偏的地方，是把它做成“公益宣传页面”或“普通招聘后台”。请始终把它当成一个严肃的残疾人就业招聘闭环：信息要清楚，状态要可信，审核和代录要可追溯，界面要克制且无障碍友好。
