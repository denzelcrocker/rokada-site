import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        hostname: 'safety-api.ru',
        pathname: '/**',
        protocol: 'https',
      },
      {
        hostname: 'api.signum-nn.ru',
        pathname: '/**',
        protocol: 'https',
      },
    ],
  },
  output: 'standalone',
  outputFileTracingIncludes: {
    '/*': ['node_modules/.pnpm/sharp@*/node_modules/sharp/src/build/Release/*.node'],
  },
  poweredByHeader: false,
}

export default nextConfig
