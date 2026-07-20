import type { Metadata } from 'next';
import { AntdRegistry } from '@ant-design/nextjs-registry';
import { Geist, Geist_Mono } from 'next/font/google';
import { AntdProvider } from './antd-provider';
import { AdminAppFrame } from '../features/admin-app-frame';
import './globals.css';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: '暖益平台端',
  description: '暖益平台管理端初始化工程',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="zh-CN"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full">
        <AntdRegistry>
          <AntdProvider>
            <AdminAppFrame>{children}</AdminAppFrame>
          </AntdProvider>
        </AntdRegistry>
      </body>
    </html>
  );
}
