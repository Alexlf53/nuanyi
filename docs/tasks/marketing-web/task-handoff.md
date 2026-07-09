# 官网 Demo 交接

更新日期：2026-07-06

## 1. 任务边界

主目录：`apps/marketing-web`

负责人称呼：小胡。

组长称呼：老梁。

官网负责：

1. 展示杭州暖益科技有限公司的基础品牌信息。
2. 用一页官网说明暖益服务残障就业与包容招聘。
3. 提供三端快捷入口：小程序、企业端、平台端。
4. 给老板演示一版可访问、可滚动、视觉完整的官网 demo。

不负责：

1. 不修改 `apps/enterprise-web`、`apps/admin-web`、`apps/api`、`apps/mp` 业务代码。
2. 不实现企业端、平台端、小程序的真实登录或鉴权。
3. 不提交真实客服表单，不接 API。
4. 不伪造真实微信小程序二维码。
5. 不承诺外链视频、外链图片的生产可用性。

## 2. 当前状态

| 项目 | 状态 |
| --- | --- |
| 会话来源 | 老梁委派官网 demo |
| worktree | `/Users/hada6/.codex/worktrees/d75e/MVP` |
| Git 分支 | `feat/marketing-web-demo` |
| 当前目录 | `apps/marketing-web` |
| 当前切片 | 官网网页：企业信息展示 + 三端快捷登录入口 |
| 当前 PR | 无 |
| 开发端口 | `3008` |
| 当前测试地址 | `http://127.0.0.1:3008/` |
| 新版视觉测试地址 | `http://127.0.0.1:3008/liquid` |
| 公共服务风测试地址 | `http://127.0.0.1:3008/care` |
| 企业端入口 | `http://127.0.0.1:3002`，新窗口打开 |
| 平台端入口 | `http://127.0.0.1:3003`，新窗口打开 |
| 小程序入口 | 当前先锚定到官网 `#miniapp` 求职服务说明 |

## 3. 已完成

1. 新增独立官网网页目录：`apps/marketing-web`。这里的 `apps/` 是 monorepo 目录命名，不代表官网是业务 App。
2. 技术栈为 React + Vite + TypeScript + Tailwind CSS。
3. 端口固定为 `3008`：
   - `pnpm --filter @nuanyi/marketing-web dev`
   - `pnpm --filter @nuanyi/marketing-web start`
4. 官网为单页网页 demo，主要模块：
   - 全屏视频 Hero。
   - 顶部导航和移动端菜单。
   - 暖益科技品牌露出。
   - 三端业务说明：企业服务、平台服务、求职服务。
   - 简化流程：企业发布岗位、平台审核上架、求职者小程序投递、客服跟进与代录、面试反馈沉淀。
   - 案例区：残障用工匹配更精准，含 4 个图文小案例。
   - 底部联系 CTA。
5. 顶部“登录”已改为下拉入口：
   - 小程序。
   - 企业端。
   - 平台端。
6. 企业端、平台端登录入口使用新窗口打开：
   - 企业端：`http://127.0.0.1:3002`
   - 平台端：`http://127.0.0.1:3003`
7. 下拉列表已去掉每项右侧箭头，并收紧多余空白。
8. 页面文案已按用户反馈多轮精简，当前语气偏克制、直接，不做公益煽情。
9. 新增一套独立新版视觉入口：
   - 原版官网保持在 `http://127.0.0.1:3008/`。
   - 新版 Liquid Glass 风格在 `http://127.0.0.1:3008/liquid`。
   - 也可通过 `http://127.0.0.1:3008/?style=liquid` 访问新版。
   - 新版只替换视觉样式和首屏视频，不改变暖益官网内容、案例、三端入口和跳转地址。
10. 新增第三套独立视觉入口：
   - 公共服务就业平台风格在 `http://127.0.0.1:3008/care`。
   - 也可通过 `http://127.0.0.1:3008/?style=care` 访问。
   - 色调参考用户最新提示词：`#FAFAF7` 暖白底、`#F46F45` 橙色、`#8BC34A` 草绿色、`#64CFC8` 青绿色。
   - 排版按 Header、Hero、Intro、Services、FeatureBlock 组织，保留原版暖益内容，不覆盖原版和 Liquid Glass 版本。
   - Banner、介绍区右侧图片、业务简介三张服务卡片已按用户提供图片填充本地图片。
   - 求职案例区当前复用原版案例图片。
   - 当前导航为：首页、业务简介、求职案例、联系我们、登录。
   - 登录为下拉入口，展示小程序、企业端、平台端。
   - 业务简介已补齐原版三端服务、三类对象和五步流程内容。
   - 联系我们栏目已改为企业/求职者身份切换表单。

## 4. 验证结果

当前可用验证命令：

```bash
pnpm --filter @nuanyi/marketing-web lint
pnpm --filter @nuanyi/marketing-web typecheck
pnpm --filter @nuanyi/marketing-web test
pnpm --filter @nuanyi/marketing-web build
curl -I http://127.0.0.1:3008/
```

最近一次已通过：

1. `pnpm --filter @nuanyi/marketing-web lint`
2. `pnpm --filter @nuanyi/marketing-web typecheck`
3. `pnpm --filter @nuanyi/marketing-web test`
4. `pnpm --filter @nuanyi/marketing-web build`
5. `curl -I http://127.0.0.1:3008/` 返回 `HTTP/1.1 200 OK`

测试覆盖：

1. Hero 视频包含 `autoPlay`、`loop`、`muted`、`playsInline`。
2. `ShinyText` 使用 Framer Motion，并包含指定蓝色和白色渐变色值。
3. 导航包含官网主要区块和登录入口。
4. 页面内容包含暖益品牌、三端说明、企业端/平台端本地地址、案例图和关键文案。
5. 原版视频和新版 Liquid Glass 视频同时保留，避免新版覆盖原版。
6. 新版入口 `/liquid` 和 `?style=liquid` 有源码测试保护。
7. 第三套入口 `/care` 和 `?style=care` 有源码测试保护。
8. `/care` 联系表单字段、登录下拉和 Banner 去浮层有源码测试保护。
9. `/care` 业务简介完整内容有源码测试保护，包含三端服务要点、三类对象和五步流程。
10. 官网联系我们表单已接真实提交主链路，默认提交到 `/api/v1/marketing/contact-leads`，支持 `VITE_MARKETING_CONTACT_API` 覆盖。

## 5. 资料与素材

仓库内参考资料：

1. `AGENTS.md`：任务边界、分支/worktree、禁止批量删除、公共底座规则。
2. `README.md`：monorepo 结构和本地开发入口。
3. `PRODUCT.md`：暖益产品语气，可信、清晰、克制；不把残疾人用户当作被帮助对象。
4. `docs/prd/2026-06-25-暖益企业端MVP-PRD.md`：企业端岗位、投递、面试、平台代录等口径。
5. `docs/prd/2026-06-25-暖益平台端MVP-PRD.md`：平台审核、客服跟进、代录留痕等口径。
6. `docs/prd/2026-06-25-暖益小程序端MVP-PRD.md`：求职者小程序、投递进度、消息和无障碍口径。
7. `docs/lead/engineering-dashboard.md`：多会话协作边界。
8. `docs/lead/web-admin-ui-quality-gate.md`：企业端/平台端后台质量门禁，仅作为入口命名和边界参考；官网不是后台页面。

缺失说明：

1. 用户最初要求读取的 `docs/lead/handoff-protocol.md` 当前仓库不存在。
2. 本次官网 handoff 参照现有 `docs/tasks/*/task-handoff.md` 结构补齐。

外链素材：

1. Hero 视频：
   - `https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260328_105406_16f4600d-7a92-4292-b96e-b19156c7830a.mp4`
   - 用途：官网首屏背景视频。
   - 未下载进仓库。
2. 新版视觉 Hero 视频：
   - `https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260703_053131_1ec3dd1c-d627-44fb-ab20-6e1fce41b0d5.mp4`
   - 用途：新版 Liquid Glass 风格首屏背景视频。
   - 未下载进仓库。
3. 案例图片来源页：
   - `https://www.55yisheng.com/product/disabled/service#lhjy`
4. 案例图片：
   - `https://kcdn.yishengdaojia.cn/20220902_service-jy-1.png`
   - `https://kcdn.yishengdaojia.cn/20220902_service-jy-2.png`
   - `https://kcdn.yishengdaojia.cn/20220902_service-jy-3.png`
   - `https://kcdn.yishengdaojia.cn/20220902_service-jy-4.png`
   - 用途：官网案例区演示。
   - 未下载进仓库。
5. 公共服务风第三套图片：
   - 当前状态：`/care` 求职案例区复用原版案例图片。
   - 本地图片：`apps/marketing-web/public/care-hero-banner.png`、`apps/marketing-web/public/care-intro-consulting.png`、`apps/marketing-web/public/care-service-enterprise.png`、`apps/marketing-web/public/care-service-platform.png`、`apps/marketing-web/public/care-service-miniapp.png`。
   - 用途：填充 `/care` Banner、介绍区右侧图片和业务简介三张服务卡片顶部图片区。
   - 当前占位：无。
   - 后续替换：等待用户提供正式插图后再接入占位区域。

## 6. 公共底座影响

本官网切片没有修改公共底座。

未触碰：

1. `packages/shared-kernel`
2. `apps/api`
3. `apps/enterprise-web`
4. `apps/admin-web`
5. `apps/mp`

说明：

1. 官网文案里出现的“审核、投递、跟进、代录”等词只作产品介绍。
2. 官网没有新增或修改业务状态机、权限码、DTO、接口契约、日志规则。
3. 如果后续把官网登录入口接真实 SSO 或统一账号体系，必须重新走公共底座判断。

## 7. 风险与阻塞

| 风险 | 当前判断 | 处理方式 |
| --- | --- | --- |
| 企业端/平台端地址是本地临时地址 | 中风险 | 当前按用户要求配置为 `3002`、`3003`；生产前改为正式域名或环境变量。 |
| 小程序入口不是二维码 | 已知限制 | 当前只锚定到官网求职服务说明；真实小程序码上线前不要伪造。 |
| 外链视频和图片稳定性 | 中风险 | 当前只用于老板 demo；生产化前需替换为可控 CDN 或自有素材。 |
| 官网仍保留 demo 邮箱 | 低风险 | `mailto:hello@nuanyi.example` 仅占位；生产前替换真实客服邮箱。 |
| 登录下拉可访问性 | 中风险 | 当前可点击展开，但未做键盘 Esc/点击外部关闭等完整菜单行为；生产化前补齐。 |

## 8. 下一步建议

1. 如果只给老板演示，保持当前版本，不继续扩功能。
2. 如果要接真实三端入口，把 `loginLinks` 从 `apps/marketing-web/src/App.tsx` 中抽到配置或环境变量。
3. 如果小程序已有真实二维码，新增小程序弹窗或二维码卡片；没有真实码前继续使用占位说明。
4. 如果官网要公开上线，优先处理素材授权、正式域名、客服邮箱、备案和 SEO metadata。
5. 如果继续优化体验，补桌面登录菜单的外部点击关闭和键盘可访问性。
6. 如果 API 服务端口不是 `3001`，本地开发时通过 `VITE_MARKETING_CONTACT_API` 或调整 `vite.config.ts` 的 `/api` proxy 对齐。

## 9. 接手必读

1. `AGENTS.md`
2. `README.md`
3. `PRODUCT.md`
4. `docs/tasks/marketing-web/task-handoff.md`
5. `docs/prd/2026-06-25-暖益企业端MVP-PRD.md`
6. `docs/prd/2026-06-25-暖益平台端MVP-PRD.md`
7. `docs/prd/2026-06-25-暖益小程序端MVP-PRD.md`
8. `apps/marketing-web/package.json`
9. `apps/marketing-web/src/App.tsx`
