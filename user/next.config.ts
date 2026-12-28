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

const standalone = process.env.VERCEL === '1' && !process.env.API_ORIGIN
const config: NextConfig = {
  env: {
    NEXT_PUBLIC_STANDALONE: standalone ? '1' : '0',
  },
  devIndicators: false,
  poweredByHeader: false,
  async rewrites() {
    if (standalone) return []
    return ['family', 'family/:action', 'login', 'published', 'published/:id', 'reports', 'speech'].map((route) => ({
      source: `/api/${route}`,
      destination: `${origin.origin}/api/${route}`,
    }))
  },
}
export default config
