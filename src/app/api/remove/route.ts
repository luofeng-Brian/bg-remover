import { NextRequest, NextResponse } from 'next/server'

// Remove.bg API Key - 从环境变量获取
const REMOVEBG_API_KEY = process.env.REMOVEBG_API_KEY

// 模拟模式：无 API Key 时返回模拟结果
const DEMO_MODE = !REMOVEBG_API_KEY || REMOVEBG_API_KEY === 'your_api_key_here'

export async function POST(request: NextRequest) {
  try {
    // 模拟模式：返回一张透明的示例图片
    if (DEMO_MODE) {
      console.log('Demo mode: returning simulated result')
      
      // 获取上传的图片
      const formData = await request.formData()
      const imageFile = formData.get('image_file') as File | null
      
      if (!imageFile) {
        return NextResponse.json(
          { error: 'NO_FILE', message: '请上传图片' },
          { status: 400 }
        )
      }

      // 直接返回原图作为模拟结果（实际项目中会调用真实 API）
      const imageBuffer = await imageFile.arrayBuffer()
      
      return new NextResponse(imageBuffer, {
        status: 200,
        headers: {
          'Content-Type': imageFile.type || 'image/png',
          'Cache-Control': 'no-store',
          'X-Demo-Mode': 'true',
        },
      })
    }

    // 检查 API Key
    if (!REMOVEBG_API_KEY) {
      return NextResponse.json(
        { error: 'API_KEY_MISSING', message: '服务配置错误：缺少 API Key' },
        { status: 500 }
      )
    }

    // 获取表单数据
    const formData = await request.formData()
    const imageFile = formData.get('image_file') as File | null
    const imageUrl = formData.get('image_url') as string | null

    // 验证输入
    if (!imageFile && !imageUrl) {
      return NextResponse.json(
        { error: 'NO_FILE', message: '请上传图片或提供图片 URL' },
        { status: 400 }
      )
    }

    // 验证文件类型
    if (imageFile) {
      const validTypes = ['image/jpeg', 'image/png', 'image/webp']
      if (!validTypes.includes(imageFile.type)) {
        return NextResponse.json(
          { error: 'INVALID_FORMAT', message: '不支持的文件格式，请上传 JPG、PNG 或 WebP 格式的图片' },
          { status: 400 }
        )
      }

      // 验证文件大小 (10MB)
      if (imageFile.size > 10 * 1024 * 1024) {
        return NextResponse.json(
          { error: 'FILE_TOO_LARGE', message: '文件大小不能超过 10MB' },
          { status: 400 }
        )
      }
    }

    // 准备发送到 Remove.bg 的数据
    const removeBgFormData = new FormData()
    
    if (imageFile) {
      removeBgFormData.append('image_file', imageFile)
    } else if (imageUrl) {
      removeBgFormData.append('image_url', imageUrl)
    }
    
    removeBgFormData.append('size', formData.get('size') as string || 'auto')
    removeBgFormData.append('format', 'png')

    // 调用 Remove.bg API
    const response = await fetch('https://api.remove.bg/v1.0/removebg', {
      method: 'POST',
      headers: {
        'X-Api-Key': REMOVEBG_API_KEY,
      },
      body: removeBgFormData,
    })

    // 处理错误响应
    if (!response.ok) {
      const errorText = await response.text()
      let errorMessage = 'Remove.bg API 调用失败'
      
      try {
        const errorJson = JSON.parse(errorText)
        errorMessage = errorJson.errors?.[0]?.title || errorMessage
      } catch {
        // 使用默认错误消息
      }

      // 特定错误处理
      if (response.status === 402) {
        return NextResponse.json(
          { error: 'QUOTA_EXCEEDED', message: 'API 配额已用完，请稍后再试' },
          { status: 503 }
        )
      }
      
      if (response.status === 400) {
        return NextResponse.json(
          { error: 'INVALID_IMAGE', message: '无法处理该图片，请尝试其他图片' },
          { status: 400 }
        )
      }

      return NextResponse.json(
        { error: 'API_ERROR', message: errorMessage },
        { status: response.status }
      )
    }

    // 返回处理后的图片
    const imageBuffer = await response.arrayBuffer()
    
    return new NextResponse(imageBuffer, {
      status: 200,
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'no-store',
      },
    })

  } catch (error) {
    console.error('Background removal error:', error)
    
    return NextResponse.json(
      { error: 'INTERNAL_ERROR', message: '服务器内部错误，请重试' },
      { status: 500 }
    )
  }
}

// 处理 OPTIONS 请求 (CORS)
export async function OPTIONS() {
  return new NextResponse(null, {
    status: 200,
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  })
}
