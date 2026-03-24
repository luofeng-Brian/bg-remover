import type { Metadata } from 'next'
import { Inter } from 'next/font/google'
import './globals.css'

const inter = Inter({ subsets: ['latin'] })

export const metadata: Metadata = {
  title: '图片背景移除 - 一键去除图片背景',
  description: '免费在线图片背景移除工具，支持 JPG、PNG、WebP 格式，一键去除背景，无需注册',
  keywords: '背景移除,抠图,去背景,透明背景,图片处理',
}

export default function RootLayout({
  children,
}: {
  children: React.ReactNode
}) {
  return (
    <html lang="zh-CN">
      <body className={inter.className}>{children}</body>
    </html>
  )
}
