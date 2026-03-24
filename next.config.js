/** @type {import('next').NextConfig} */
const nextConfig = {
  // 开发时注释掉静态导出，支持 API 路由
  // output: 'export',
  images: {
    unoptimized: true,
  },
}

module.exports = nextConfig
