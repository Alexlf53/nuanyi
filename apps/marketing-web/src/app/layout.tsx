import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "暖益科技 | 残障就业与包容招聘官网 Demo",
  description:
    "杭州暖益科技有限公司官网 demo，展示残障就业服务、企业招聘入口与联系方式。",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
