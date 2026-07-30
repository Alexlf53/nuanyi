import type { NextConfig } from "next";

const enterpriseApiProxyOrigin = process.env.ENTERPRISE_API_PROXY_ORIGIN ?? 'http://127.0.0.1:3001';

const nextConfig: NextConfig = {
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
