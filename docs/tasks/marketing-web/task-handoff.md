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
| 当前目标 | 独立官网 demo，三屏 masked-card 视觉版本 |

## 3. 实现摘要

1. `apps/marketing-web` 已切为独立 React + Vite + TypeScript + Tailwind CSS 单页 demo，端口 `3008`。
2. 页面主体实现集中在 `apps/marketing-web/src/App.tsx`，包含 splash 计数、固定导航、移动端菜单、三屏内容、masked-card 背景窗口效果和联系表单。
3. 三屏内容按暖益项目改写：
   - Section 1：暖益就业 hero，强调残障就业、企业招聘协同、平台审核流转、小程序求职体验。
   - Section 2：服务闭环，展示企业入驻、岗位审核、求职投递、客服跟进。
   - Section 3：快捷入口与公司能力，承接企业端、平台端、小程序占位和平台审核/求职进度信息。
4. 快捷入口指向：
   - 企业端：`http://localhost:3000/login`
   - 平台端：`http://localhost:3001/login`
   - 小程序：占位提示“微信扫码 / 小程序即将开放”
5. 联系客服弹窗表单支持：
   - 我要找工作：联系姓名、手机号码
   - 我要招员工：企业全称、联系人、职位、联系人电话号码
6. 提交仅做前端校验和 demo 成功态，不调用 API。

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
7. 当前测试地址：`http://127.0.0.1:3008/`。

## 5. 外部资料与素材

1. 仓库内资料：
   - `PRODUCT.md`
   - `docs/prd/2026-06-25-暖益企业端MVP-PRD.md`
   - `docs/prd/2026-06-25-暖益平台端MVP-PRD.md`
   - `docs/prd/2026-06-25-暖益小程序端MVP-PRD.md`
   用途：提炼官网上的业务闭环说明、三端协同表达与入口命名。
2. 外链图片：
   - `https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260624_113640_ccf3cf97-d447-425b-a134-d7b09fc743fc.png&w=1280&q=85`
   - `https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260624_114219_414dfe80-f15c-4e25-bf52-b13721f4bd88.png&w=1280&q=85`
   - `https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260624_115253_c19ab167-8dd5-48b4-967d-b9f0d9d6e8fb.png&w=1280&q=85`
   - `https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260624_115237_fc519057-6e87-4abf-999a-9610b8b085b4.png&w=1280&q=85`
   - `https://images.higgs.ai/?default=1&output=webp&url=https%3A%2F%2Fd8j0ntlcm91z4.cloudfront.net%2Fuser_38xzZboKViGWJOttwIXH07lWA1P%2Fhf_20260624_114355_752ba9e6-0942-4abb-9047-5d9bb16632e9.png&w=1280&q=85`
   用途：按用户指定视觉参考实现 masked-card 背景、入口图片和第三屏背景图；未下载进仓库。
3. 公开信息引用策略：
   - 页面文案采用“公开材料持续强调残疾人就业服务、按比例就业与数字化服务能力建设”的概括性表达，不在当前 demo 页面直接写未经逐条核验的统计数字。
   - 若后续要落具体数据，建议优先补充中国残联、国务院新闻办或政府公开统计页面的可复核链接后再上页面。
4. 若外链视频不可访问：
   - 已内置 CSS 玻璃球 fallback，不会黑屏或出现空白 hero。

## 6. 风险与备注

1. 当前视觉图使用用户指定外链，只作 demo 展示；若后续要生产化，需要确认授权、稳定性与备案策略。
2. 字体通过 `index.html` 引入用户指定 `Open Sauce One` onlinewebfonts 链接，网络不可访问时会回退系统字体。
3. 官网与三端业务应用解耦；当前仅通过链接指向本地登录页，不做跨端集成。
4. 本轮未将不明授权图片下载进仓库；如果后续要加入真实人物或办公场景图片，建议只接入可明确商用授权的 Pexels / Unsplash / 政府公开素材，并在 handoff 追加来源。
