'use client'

import { useState, useCallback } from 'react'
import { useDropzone } from 'react-dropzone'
import Image from 'next/image'

type ProcessingState = 'idle' | 'uploading' | 'processing' | 'success' | 'error'

export default function Home() {
  const [originalImage, setOriginalImage] = useState<string | null>(null)
  const [originalFileName, setOriginalFileName] = useState<string>('')
  const [processedImage, setProcessedImage] = useState<string | null>(null)
  const [state, setState] = useState<ProcessingState>('idle')
  const [error, setError] = useState<string>('')
  const [progress, setProgress] = useState<number>(0)

  // 处理文件上传
  const processFile = useCallback(async (file: File) => {
    // 验证文件类型
    const validTypes = ['image/jpeg', 'image/png', 'image/webp']
    if (!validTypes.includes(file.type)) {
      setError('不支持的文件格式，请上传 JPG、PNG 或 WebP 格式的图片')
      setState('error')
      return
    }

    // 验证文件大小 (10MB)
    if (file.size > 10 * 1024 * 1024) {
      setError('文件大小不能超过 10MB')
      setState('error')
      return
    }

    // 创建预览
    const reader = new FileReader()
    reader.onload = async (e) => {
      setOriginalImage(e.target?.result as string)
      setOriginalFileName(file.name.replace(/\.[^/.]+$/, ''))
    }
    reader.readAsDataURL(file)

    // 开始处理
    setState('uploading')
    setProgress(0)
    setError('')
    setProcessedImage(null)

    try {
      const formData = new FormData()
      formData.append('image_file', file)
      formData.append('size', 'auto')

      // 模拟上传进度
      const progressInterval = setInterval(() => {
        setProgress((prev) => Math.min(prev + 10, 90))
      }, 100)

      // API 地址：本地开发用 /api/remove，生产环境可改为 Worker URL
      const apiBaseUrl = process.env.NEXT_PUBLIC_API_URL || ''
      const response = await fetch(`${apiBaseUrl}/api/remove`, {
        method: 'POST',
        body: formData,
      })

      clearInterval(progressInterval)
      setProgress(95)

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(errorData.message || `处理失败: ${response.status}`)
      }

      // 获取处理后的图片
      const blob = await response.blob()
      const imageUrl = URL.createObjectURL(blob)
      
      setProgress(100)
      setProcessedImage(imageUrl)
      setState('success')
    } catch (err) {
      clearInterval(progressInterval)
      setError(err instanceof Error ? err.message : '处理失败，请重试')
      setState('error')
    }
  }, [])

  // Dropzone 配置
  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop: (acceptedFiles) => {
      if (acceptedFiles.length > 0) {
        processFile(acceptedFiles[0])
      }
    },
    accept: {
      'image/jpeg': ['.jpg', '.jpeg'],
      'image/png': ['.png'],
      'image/webp': ['.webp'],
    },
    maxFiles: 1,
    disabled: state === 'uploading' || state === 'processing',
  })

  // 下载图片
  const downloadImage = () => {
    if (!processedImage) return
    
    const link = document.createElement('a')
    link.href = processedImage
    link.download = `${originalFileName}_removed_bg.png`
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
  }

  // 重置
  const reset = () => {
    setOriginalImage(null)
    setProcessedImage(null)
    setOriginalFileName('')
    setState('idle')
    setError('')
    setProgress(0)
  }

  return (
    <main className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white text-lg">✨</span>
            </div>
            <span className="font-bold text-xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              BG Remover
            </span>
          </div>
          <nav className="flex gap-6 text-sm text-gray-600">
            <a href="#features" className="hover:text-blue-600 transition-colors">功能</a>
            <a href="#about" className="hover:text-blue-600 transition-colors">关于</a>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-4xl mx-auto px-4 py-12">
        {/* Title */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            一键去除图片背景
          </h1>
          <p className="text-lg text-gray-600">
            免费、快速、无需注册，3秒完成背景移除
          </p>
        </div>

        {/* Upload Area */}
        {(state === 'idle' || state === 'error') && (
          <div
            {...getRootProps()}
            className={`
              relative border-2 border-dashed rounded-2xl p-12 text-center cursor-pointer
              transition-all duration-300 bg-white
              ${isDragActive 
                ? 'border-blue-500 bg-blue-50 scale-[1.02]' 
                : 'border-gray-300 hover:border-blue-400 hover:bg-gray-50'
              }
              ${state === 'error' ? 'border-red-300 bg-red-50' : ''}
            `}
          >
            <input {...getInputProps()} />
            
            <div className="flex flex-col items-center gap-4">
              <div className={`
                w-16 h-16 rounded-full flex items-center justify-center
                ${isDragActive ? 'bg-blue-100' : 'bg-gray-100'}
              `}>
                <span className="text-3xl">📷</span>
              </div>
              
              {isDragActive ? (
                <p className="text-xl text-blue-600 font-medium">
                  松开鼠标上传图片
                </p>
              ) : (
                <>
                  <p className="text-xl text-gray-700 font-medium">
                    拖拽图片到这里，或 <span className="text-blue-600">点击上传</span>
                  </p>
                  <p className="text-sm text-gray-500">
                    支持 JPG、PNG、WebP 格式，最大 10MB
                  </p>
                </>
              )}
            </div>

            {state === 'error' && (
              <div className="mt-4 p-3 bg-red-100 rounded-lg text-red-700 text-sm">
                {error}
              </div>
            )}
          </div>
        )}

        {/* Processing State */}
        {(state === 'uploading' || state === 'processing') && (
          <div className="bg-white rounded-2xl p-8 shadow-lg">
            <div className="flex flex-col items-center gap-6">
              {/* Preview */}
              {originalImage && (
                <div className="relative w-48 h-48 rounded-lg overflow-hidden">
                  <img
                    src={originalImage}
                    alt="原图预览"
                    className="w-full h-full object-cover"
                  />
                </div>
              )}
              
              {/* Progress */}
              <div className="w-full max-w-md">
                <div className="flex justify-between text-sm text-gray-600 mb-2">
                  <span>处理中...</span>
                  <span>{progress}%</span>
                </div>
                <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-blue-500 to-purple-500 transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>
              </div>

              <p className="text-gray-500 text-sm">
                正在调用 AI 去除背景，请稍候...
              </p>
            </div>
          </div>
        )}

        {/* Success State - Preview */}
        {state === 'success' && originalImage && processedImage && (
          <div className="space-y-6">
            {/* Comparison */}
            <div className="bg-white rounded-2xl p-6 shadow-lg">
              <div className="grid md:grid-cols-2 gap-6">
                {/* Original */}
                <div className="space-y-3">
                  <h3 className="font-medium text-gray-700 text-center">原图</h3>
                  <div className="relative aspect-square rounded-lg overflow-hidden bg-gray-100">
                    <img
                      src={originalImage}
                      alt="原图"
                      className="w-full h-full object-contain"
                    />
                  </div>
                </div>

                {/* Processed */}
                <div className="space-y-3">
                  <h3 className="font-medium text-gray-700 text-center">去除背景后</h3>
                  <div className="relative aspect-square rounded-lg overflow-hidden checkerboard">
                    <img
                      src={processedImage}
                      alt="处理后"
                      className="w-full h-full object-contain"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <button
                onClick={downloadImage}
                className="px-8 py-3 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl font-medium hover:opacity-90 transition-opacity flex items-center justify-center gap-2"
              >
                <span>下载图片</span>
                <span>PNG</span>
              </button>
              
              <button
                onClick={reset}
                className="px-8 py-3 bg-gray-100 text-gray-700 rounded-xl font-medium hover:bg-gray-200 transition-colors"
              >
                重新上传
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Features Section */}
      <section id="features" className="bg-white py-16 border-t">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-center mb-12 text-gray-900">
            为什么选择我们？
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center p-6">
              <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">⚡</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">快速处理</h3>
              <p className="text-gray-600 text-sm">
                基于先进 AI 技术，3秒内完成背景移除
              </p>
            </div>
            
            <div className="text-center p-6">
              <div className="w-12 h-12 bg-green-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🎯</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">精准识别</h3>
              <p className="text-gray-600 text-sm">
                智能识别主体，边缘处理自然流畅
              </p>
            </div>
            
            <div className="text-center p-6">
              <div className="w-12 h-12 bg-purple-100 rounded-xl flex items-center justify-center mx-auto mb-4">
                <span className="text-2xl">🔒</span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">隐私安全</h3>
              <p className="text-gray-600 text-sm">
                图片处理后不存储，保护您的隐私
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="about" className="bg-gray-900 text-gray-400 py-8">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <p className="text-sm">
            © 2026 BG Remover. 基于 Remove.bg API 构建。
          </p>
        </div>
      </footer>
    </main>
  )
}
