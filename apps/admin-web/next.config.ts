import type { NextConfig } from "next";

const adminApiProxyTarget =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, '').replace(/\/api\/v1$/, '') ?? 'http://127.0.0.1:3001';

const nextConfig: NextConfig = {
  transpilePackages: ['@nuanyi/shared-kernel'],
  allowedDevOrigins: ['127.0.0.1'],
  devIndicators: false,
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${adminApiProxyTarget}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;
