# 官网 Demo 交接

更新日期：2026-06-30

## 1. 任务边界

主目录：`apps/marketing-web`

负责人称呼：小胡。

组长称呼：老梁。

官网 demo 负责：

1. 杭州暖益科技有限公司官网 demo。
2. 企业端 / 平台端 / 小程序入口聚合展示。
3. 官网联系表单 demo 交互与前端成功态。

不负责：

1. 修改 `apps/enterprise-web`、`apps/admin-web`、`apps/api`、`apps/mp` 的业务逻辑。
2. 恢复旧业务 mock 数据。
3. 承诺真实客服、真实二维码或真实 API 提交。

## 2. 当前状态

| 项目 | 状态 |
| --- | --- |
| 会话来源 | 老梁委派官网 demo |
| worktree | `/Users/hada6/.codex/worktrees/d75e/MVP` |
| Git 分支 | `feat/marketing-web-demo` |
| 当前 app | `apps/marketing-web` |
| 当前目标 | 独立官网 demo，风格参考 Liquid Glass Hero |

## 3. 实现摘要

1. 新建独立 Next app：`apps/marketing-web`。
2. 首屏采用中文化 Liquid Glass Hero，保留白底、左上浅蓝光晕、sticky 玻璃导航和右侧玻璃球媒介位。
3. 快捷入口指向：
   - 企业端：`http://localhost:3000/login`
   - 平台端：`http://localhost:3001/login`
   - 小程序：占位提示“微信扫码 / 小程序即将开放”
4. 联系客服弹窗表单支持：
   - 我要找工作：联系姓名、手机号码
   - 我要招员工：企业全称、联系人、职位、联系人电话号码
5. 提交仅做前端校验和 demo 成功态，不调用 API。

## 4. 验证要求

1. `pnpm install`
2. `pnpm --filter @nuanyi/marketing-web test`
3. `pnpm --filter @nuanyi/marketing-web lint`
4. `pnpm --filter @nuanyi/marketing-web typecheck`
5. `pnpm --filter @nuanyi/marketing-web build`
6. 本地 `http://localhost:3008` HTTP 200 与浏览器验收

已完成结果：

1. `pnpm install` 成功。
2. `pnpm --filter @nuanyi/marketing-web test` 通过。
3. `pnpm --filter @nuanyi/marketing-web lint` 已通过。
4. `pnpm --filter @nuanyi/marketing-web typecheck` 通过。
5. `pnpm --filter @nuanyi/marketing-web build` 通过。
6. `curl -I http://localhost:3008` 返回 `HTTP/1.1 200 OK`。
7. 使用系统 Chrome 无头截图验收首屏：`/Users/hada6/.codex/worktrees/d75e/MVP/.codex/marketing-home-3008.png`。

## 5. 外部资料与素材

1. 仓库内资料：
   - `PRODUCT.md`
   - `docs/prd/2026-06-25-暖益企业端MVP-PRD.md`
   - `docs/prd/2026-06-25-暖益平台端MVP-PRD.md`
   - `docs/prd/2026-06-25-暖益小程序端MVP-PRD.md`
   用途：提炼官网上的业务闭环说明、三端协同表达与入口命名。
2. 外链视频：
   - `https://future.co/images/homepage/glassy-orb/orb-purple.webm`
   用途：Hero 右侧玻璃球动态媒介参考。
3. 公开信息引用策略：
   - 页面文案采用“公开材料持续强调残疾人就业服务、按比例就业与数字化服务能力建设”的概括性表达，不在当前 demo 页面直接写未经逐条核验的统计数字。
   - 若后续要落具体数据，建议优先补充中国残联、国务院新闻办或政府公开统计页面的可复核链接后再上页面。
4. 若外链视频不可访问：
   - 已内置 CSS 玻璃球 fallback，不会黑屏或出现空白 hero。

## 6. 风险与备注

1. 当前 hero 视频使用外链 `future.co` 的 webm，只作 demo 展示；若网络不可访问，页面会自动回退到 CSS 玻璃球。
2. 字体优先尝试 `Fustat` 与 `Inter` 的系统 fallback，不额外下载字体文件时需在最终交接说明里明确。
3. 官网与三端业务应用解耦；当前仅通过链接指向本地登录页，不做跨端集成。
4. 无头 Chrome 截图过程中会出现与 Google 文档安装相关的系统级错误日志，但不影响页面 HTTP 200 和官网首屏渲染。
5. 本轮未将不明授权图片下载进仓库；如果后续要加入真实人物或办公场景图片，建议只接入可明确商用授权的 Pexels / Unsplash / 政府公开素材，并在 handoff 追加来源。
