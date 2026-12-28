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

/** @type {import('next').NextConfig} */
const config = {
  devIndicators: false,
  poweredByHeader: false,
  async rewrites() {
    return ['story', 'family', 'login', 'published', 'reports', 'speech'].map((route) => ({
      source: `/api/${route}/:path*`,
      destination: `${origin.origin}/api/${route}/:path*`,
    }))
  },
  async redirects() {
    const admin = new URL(process.env.ADMIN_ORIGIN || 'http://127.0.0.1:3001')
    if (!['http:', 'https:'].includes(admin.protocol)) throw new Error('ADMIN_ORIGIN không hợp lệ.')
    return [
      { source: '/admin/:path*', destination: admin.origin + '/admin/:path*', permanent: false },
      { source: '/admin.html', destination: admin.origin + '/admin', permanent: false },
      { source: '/studio.html', destination: admin.origin + '/admin/studio', permanent: false },
      { source: '/khung-hinh.html', destination: '/khung-hinh', permanent: false },
    ]
  },
}
export default config
