# Marketing Web Demo 交接

更新日期：2026-07-02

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
| 当前目标 | 暖益官网老板演示版 |

## 3. 实现摘要

1. `apps/marketing-web` 为独立 React + Vite + TypeScript + Tailwind CSS 单页 demo，端口 `3008`。
2. 页面主体实现集中在 `apps/marketing-web/src/App.tsx`。
3. 当前版本沿用全屏视频 Hero 视觉范式，内容改为暖益业务：
   - CloudFront MP4 背景，`autoPlay loop muted playsInline`。
   - 顶部 max-w-7xl 导航、Logo、桌面 pill nav、移动 hamburger menu。
   - 双栏说明文字、居中主标题、Framer Motion `ShinyText` 渐变扫光。
   - CTA 使用 `lucide-react` ArrowRight，支持 hover 位移。
4. 页面文案聚焦杭州暖益科技有限公司、残障就业、包容招聘、企业端/平台端/小程序三端协同。
5. 案例区已拆成 4 个灵活就业小案例：居家客服外呼、在线接待与跟进、后台信息录入、纸质材料整理。

## 4. 验证要求

1. `pnpm install`
2. `pnpm --filter @nuanyi/marketing-web test`
3. `pnpm --filter @nuanyi/marketing-web lint`
4. `pnpm --filter @nuanyi/marketing-web typecheck`
5. `pnpm --filter @nuanyi/marketing-web build`
6. 本地 `http://localhost:3008` HTTP 200 与浏览器验收

已完成结果：

1. `pnpm install` 成功。
2. 2026-07-02 `pnpm --filter @nuanyi/marketing-web test` 通过。
3. 2026-07-02 `pnpm --filter @nuanyi/marketing-web lint` 通过。
4. 2026-07-02 `pnpm --filter @nuanyi/marketing-web typecheck` 通过。
5. 2026-07-02 `pnpm --filter @nuanyi/marketing-web build` 通过。
6. 2026-07-02 `curl -I http://127.0.0.1:3008/` 返回 `HTTP/1.1 200 OK`。
7. 当前测试地址：`http://127.0.0.1:3008/`。

## 5. 外部资料与素材

1. 仓库内资料：
   - `PRODUCT.md`
   - `docs/prd/2026-06-25-暖益企业端MVP-PRD.md`
   - `docs/prd/2026-06-25-暖益平台端MVP-PRD.md`
   - `docs/prd/2026-06-25-暖益小程序端MVP-PRD.md`
   用途：提炼官网上的业务闭环说明、三端协同表达与入口命名。
2. 外链视频：
   - `https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260328_105406_16f4600d-7a92-4292-b96e-b19156c7830a.mp4`
   用途：暖益官网 hero 全屏背景；未下载进仓库。
3. 外链图片：
   - 来源页面：`https://www.55yisheng.com/product/disabled/service#lhjy`
   - `https://kcdn.yishengdaojia.cn/20220902_service-jy-1.png`
   - `https://kcdn.yishengdaojia.cn/20220902_service-jy-2.png`
   - `https://kcdn.yishengdaojia.cn/20220902_service-jy-3.png`
   - `https://kcdn.yishengdaojia.cn/20220902_service-jy-4.png`
   用途：灵活就业案例区图片演示；未下载进仓库。
4. 公开信息引用策略：
   - 页面文案采用“公开材料持续强调残疾人就业服务、按比例就业与数字化服务能力建设”的概括性表达，不在当前 demo 页面直接写未经逐条核验的统计数字。
   - 若后续要落具体数据，建议优先补充中国残联、国务院新闻办或政府公开统计页面的可复核链接后再上页面。
5. 若外链视频不可访问：
   - 已内置 CSS 玻璃球 fallback，不会黑屏或出现空白 hero。

## 6. 风险与备注

1. 当前视频使用用户指定外链，只作 demo 展示；若后续要生产化，需要确认授权、稳定性与备案策略。
2. 字体使用 Inter 系统/浏览器 fallback，未额外下载字体文件。
3. 本版本仅做暖益官网视觉 demo，与暖益三端业务应用解耦。
