import type { NextConfig } from 'next'

const origin = new URL(process.env.API_ORIGIN || 'http://127.0.0.1:4000')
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
  async rewrites() {
    return ['story', 'family', 'login', 'published', 'published/:id', 'reports', 'speech'].map((route) => ({
      source: `/api/${route}`,
      destination: `${origin.origin}/api/${route}`,
    }))
  },
}
export default config
