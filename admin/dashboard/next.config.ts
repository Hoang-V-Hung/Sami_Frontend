import type { NextConfig } from 'next'

const origin = new URL(process.env.API_ORIGIN || 'http://127.0.0.1:3000')
if (
  !['http:', 'https:'].includes(origin.protocol) ||
  origin.pathname !== '/' ||
  origin.username ||
  origin.password ||
  origin.search ||
  origin.hash
) {
  throw new Error('API_ORIGIN phải là địa chỉ máy chủ, không kèm đường dẫn hoặc thông tin đăng nhập.')
}

const config: NextConfig = {
  devIndicators: false,
  poweredByHeader: false,
  webpack(config) {
    const images = config.module.rules.find((rule: { test?: RegExp }) => rule.test?.test?.('icon.svg'))
    if (images) images.exclude = /\.svg$/i
    config.module.rules.push({
      test: /\.svg$/i,
      issuer: /\.[jt]sx?$/,
      use: [{ loader: '@svgr/webpack', options: { svgo: false } }],
    })
    return config
  },
  async rewrites() {
    if (process.env.VERCEL === '1' && !process.env.API_ORIGIN) return []
    return ['staff/:path*', 'studio', 'speech'].map((route) => ({
      source: `/api/${route}`,
      destination: `${origin.origin}/api/${route}`,
    }))
  },
}
export default config
