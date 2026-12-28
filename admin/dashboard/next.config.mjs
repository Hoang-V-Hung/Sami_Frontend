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
  webpack(config) {
    const images = config.module.rules.find((rule) => rule.test?.test?.('icon.svg'))
    if (images) images.exclude = /\.svg$/i
    config.module.rules.push({
      test: /\.svg$/i,
      issuer: /\.[jt]sx?$/,
      use: [{ loader: '@svgr/webpack', options: { svgo: false } }],
    })
    return config
  },
  async rewrites() {
    return [{ source: '/api/:path*', destination: `${origin.origin}/api/:path*` }]
  },
  async redirects() {
    return [{ source: '/studio', destination: '/admin/studio', permanent: false }]
  },
}
export default config
