import type { NextConfig } from "next";
import { resolve } from "node:path";

const enterpriseApiProxyOrigin = process.env.ENTERPRISE_API_PROXY_ORIGIN ?? 'http://127.0.0.1:3001';
const workspaceRoot = resolve(process.cwd(), '../..');

const nextConfig: NextConfig = {
  turbopack: {
    root: workspaceRoot,
  },
  allowedDevOrigins: ['127.0.0.1'],
  devIndicators: false,
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${enterpriseApiProxyOrigin}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
