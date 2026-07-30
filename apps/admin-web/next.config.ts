import type { NextConfig } from "next";
import { resolve } from "node:path";

const adminApiProxyTarget =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, '').replace(/\/api\/v1$/, '') ?? 'http://127.0.0.1:3001';
const workspaceRoot = resolve(process.cwd(), '../..');

const nextConfig: NextConfig = {
  turbopack: {
    root: workspaceRoot,
  },
  transpilePackages: ['@nuanyi/shared-kernel'],
  allowedDevOrigins: ['127.0.0.1'],
  devIndicators: false,
  async rewrites() {
    return [
      {
        source: '/api/v1/:path*',
        destination: `${adminApiProxyTarget}/api/v1/:path*`,
      },
    ];
  },
};

export default nextConfig;
