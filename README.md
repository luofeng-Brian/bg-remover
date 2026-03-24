# BG Remover - 图片背景移除工具

一键去除图片背景的在线工具，基于 Next.js + Tailwind CSS 构建。

## 🚀 快速开始

### 1. 安装依赖

```bash
cd bg-remover
npm install
```

### 2. 配置环境变量

复制环境变量示例文件：

```bash
cp .env.example .env.local
```

编辑 `.env.local`，填入你的 Remove.bg API Key：

```env
REMOVEBG_API_KEY=your_actual_api_key
```

> 💡 从 [Remove.bg API](https://www.remove.bg/api) 获取免费 API Key（每月 50 张）

### 3. 本地开发

```bash
npm run dev
```

访问 http://localhost:3000

### 4. 构建生产版本

```bash
npm run build
```

## 📦 部署

### 方案一：Vercel 部署（推荐）

[![Deploy with Vercel](https://vercel.com/button)](https://vercel.com/new)

1. 连接 GitHub 仓库
2. 添加环境变量 `REMOVEBG_API_KEY`
3. 自动部署完成

### 方案二：Cloudflare Pages + Workers

#### 部署前端 (Pages)

```bash
npm run build
# 在 Cloudflare Dashboard 创建 Pages 项目，上传 out 目录
```

#### 部署 API (Workers)

```bash
cd worker
wrangler login
wrangler secret put REMOVEBG_API_KEY  # 输入你的 API Key
wrangler deploy
```

然后修改前端代码中的 API 地址：

```typescript
// src/app/page.tsx
const response = await fetch('https://bg-remover-api.your-subdomain.workers.dev', {
  method: 'POST',
  body: formData,
})
```

### 方案三：其他平台

- **Netlify**: 支持静态部署 + Netlify Functions
- **Railway**: 支持完整 Next.js SSR
- **自有服务器**: 使用 `npm run start` 运行

## 🛠️ 技术栈

| 技术 | 用途 |
|------|------|
| Next.js 14 | React 框架 |
| Tailwind CSS | 样式 |
| react-dropzone | 文件上传 |
| Remove.bg API | 背景移除 |

## 📁 项目结构

```
bg-remover/
├── src/
│   └── app/
│       ├── api/
│       │   └── remove/
│       │       └── route.ts     # API 路由
│       ├── globals.css          # 全局样式
│       ├── layout.tsx           # 布局
│       └── page.tsx             # 主页面
├── worker/
│   ├── index.js                 # Cloudflare Worker 代码
│   └── wrangler.toml            # Worker 配置
├── public/                      # 静态资源
├── .env.local                   # 环境变量
├── next.config.js               # Next.js 配置
├── tailwind.config.js           # Tailwind 配置
└── package.json
```

## 🔧 配置说明

### Remove.bg API

- 免费额度：50 张/月
- 支持格式：JPG, PNG, WebP
- 最大文件：10MB
- 输出格式：透明 PNG

### 环境变量

| 变量名 | 说明 | 必需 |
|--------|------|------|
| `REMOVEBG_API_KEY` | Remove.bg API Key | 是 |

## 🎨 自定义

### 修改样式

编辑 `tailwind.config.js` 和 `src/app/globals.css`

### 修改文案

编辑 `src/app/page.tsx` 中的文本内容

### 添加功能

- 批量处理：修改 dropzone 配置 `maxFiles`
- 自定义背景：添加背景选择功能
- 更多 API：添加其他背景移除 API 作为备选

## 📝 License

MIT

---

**构建者**: AI Assistant  
**日期**: 2026-03-21
