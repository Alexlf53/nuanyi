"use client";

import Link from "next/link";
import { useState } from "react";
import { ContactModal } from "./contact-modal";

const heroHighlights = [
  "企业招聘协同",
  "平台审核与线索流转",
  "小程序求职体验",
];

const businessPoints = [
  {
    title: "让残障求职者更快看见合适岗位",
    body: "围绕岗位、薪资、距离与无障碍支持信息组织求职体验，减少重复补资料和无效投递。",
  },
  {
    title: "让企业把招聘推进留在同一条工作流里",
    body: "从企业入驻、职位审核到投递处理和面试跟进，帮助招聘团队在一个闭环里协同。",
  },
  {
    title: "让平台能承接审核、客服催办与风控留痕",
    body: "平台管理端承担审核、催办、代录和风控职责，确保招聘进度对企业与求职者都可追踪。",
  },
];

const sourceNotes = [
  "暖益基于仓库 PRD 梳理业务闭环：企业端、平台端、小程序三端联动。",
  "中国残联与国务院新闻发布公开材料持续强调残疾人就业服务、按比例就业与数字化服务能力建设。",
  "站内示意图以 CSS 玻璃球与公开可访问视频外链为主，不下载不明版权图片进仓库。",
];

const supportLogos = ["企业招聘", "平台审核", "求职记录", "包容岗位", "服务闭环"];

export default function HomePage() {
  const [contactOpen, setContactOpen] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  return (
    <main className="marketing-page">
      <div className="page-glow" aria-hidden="true" />

      <header className="site-header">
        <nav className="nav-shell" aria-label="官网导航">
          <a className="brand" href="#top">
            <span className="brand-mark" aria-hidden="true" />
            暖益科技
          </a>
          <div className="nav-links">
            <a href="#top">首页</a>
            <a href="#business">业务</a>
            <a href="#company">公司</a>
            <a href="#contact">联系我们</a>
          </div>
          <button className="button button-primary nav-button" type="button" onClick={() => setContactOpen(true)}>
            立即联系
          </button>
        </nav>
      </header>

      <section className="hero section" id="top">
        <div className="hero-copy">
          <p className="hero-badge">服务残障就业与包容招聘</p>
          <h1>让每一次招聘协作，都更接近真实可达的就业机会。</h1>
          <p className="hero-lead">
            杭州暖益科技有限公司正在打造一套连接企业、平台与求职者的招聘闭环，帮助残障就业服务从信息发布走向可追踪、可协同、可持续的实际工作流。
          </p>
          <div className="hero-actions">
            <button className="button button-primary" type="button" onClick={() => setContactOpen(true)}>
              联系我们
            </button>
            <a className="button button-secondary" href="#business">
              开始了解
            </a>
          </div>
          <ul className="hero-highlights" aria-label="产品亮点">
            {heroHighlights.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>

        <div className="hero-media">
          <div className="orb-stage">
            {!videoFailed ? (
              <video
                autoPlay
                className="orb-video"
                loop
                muted
                playsInline
                poster=""
                onError={() => setVideoFailed(true)}
              >
                <source src="https://future.co/images/homepage/glassy-orb/orb-purple.webm" type="video/webm" />
              </video>
            ) : null}
            <div className={videoFailed ? "orb-fallback is-visible" : "orb-fallback"} aria-hidden="true" />
            <div className="orb-card">
              <p>暖益官网 Demo</p>
              <strong>杭州暖益科技有限公司</strong>
              <span>围绕企业招聘、平台运营与小程序求职，建立可达且可信的招聘闭环。</span>
            </div>
          </div>
        </div>
      </section>

      <section className="section portal-section" id="business">
        <div className="section-heading">
          <p>业务简介</p>
          <h2>三端协同，不把残障就业服务拆成互相看不见的孤岛。</h2>
        </div>
        <div className="portal-grid">
          {businessPoints.map((item) => (
            <article className="portal-card" key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.body}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="section quick-entry">
        <div className="section-heading">
          <p>快捷入口</p>
          <h2>企业端、平台端与微信小程序入口各自独立，演示不混入业务后台。</h2>
        </div>
        <div className="entry-grid">
          <article className="entry-card">
            <h3>企业端登录</h3>
            <p>进入企业工作台，查看招聘协同、职位审核与投递处理流程。</p>
            <Link href="http://localhost:3000/login" className="text-link">
              打开企业端 /login
            </Link>
          </article>
          <article className="entry-card">
            <h3>平台端登录</h3>
            <p>查看审核中心、投递线索、客服催办与风控管理的后台入口。</p>
            <Link href="http://localhost:3001/login" className="text-link">
              打开平台端 /login
            </Link>
          </article>
          <article className="entry-card">
            <h3>微信小程序</h3>
            <p>当前展示为官网 demo 占位，不伪造二维码，保留后续扫码接入空间。</p>
            <div className="miniapp-placeholder" aria-label="微信小程序即将开放">
              <span>微信扫码</span>
              <strong>小程序即将开放</strong>
            </div>
          </article>
        </div>
      </section>

      <section className="section company-section" id="company">
        <div className="company-panel">
          <div className="section-heading">
            <p>公司简介</p>
            <h2>杭州暖益科技有限公司，专注残障就业与包容招聘场景的数字化协同。</h2>
          </div>
          <p className="company-copy">
            暖益不是单纯的宣传页产品，而是围绕真实招聘闭环组织产品能力。企业侧关注职位与投递处理，平台侧承接审核、催办与客服代录，求职者侧在微信小程序里完成职位浏览、简历维护和进度查看。
          </p>
          <ul className="source-list">
            {sourceNotes.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section contact-strip" id="contact">
        <div>
          <p>联系我们</p>
          <h2>如果你在做包容招聘、残障就业服务或企业人才协同，欢迎直接交流。</h2>
        </div>
        <button className="button button-primary" type="button" onClick={() => setContactOpen(true)}>
          打开联系表单
        </button>
      </section>

      <footer className="site-footer">
        <div className="logo-row" aria-label="连接企业、平台与求职者">
          {supportLogos.map((logo) => (
            <span key={logo}>{logo}</span>
          ))}
        </div>
        <p>连接企业、平台与求职者</p>
      </footer>

      <ContactModal open={contactOpen} onClose={() => setContactOpen(false)} />
    </main>
  );
}
