// Cloudflare Pages Function for Remove.bg API
export async function onRequestPost(context) {
  const { request, env } = context
  
  try {
    // 检查 API Key
    const apiKey = env.REMOVEBG_API_KEY
    if (!apiKey) {
      return jsonResponse({ error: 'API_KEY_MISSING', message: '服务配置错误' }, 500)
    }

    // 获取表单数据
    const formData = await request.formData()
    const imageFile = formData.get('image_file')
    const imageUrl = formData.get('image_url')

    // 验证输入
    if (!imageFile && !imageUrl) {
      return jsonResponse({ error: 'NO_FILE', message: '请上传图片' }, 400)
    }

    // 准备发送到 Remove.bg 的数据
    const removeBgFormData = new FormData()
    
    if (imageFile) {
      removeBgFormData.append('image_file', imageFile)
    } else if (imageUrl) {
      removeBgFormData.append('image_url', imageUrl)
    }
    
    removeBgFormData.append('size', formData.get('size') || 'auto')
    removeBgFormData.append('format', 'png')

    // 调用 Remove.bg API
    const response = await fetch('https://api.remove.bg/v1.0/removebg', {
      method: 'POST',
      headers: {
        'X-Api-Key': apiKey,
      },
      body: removeBgFormData,
    })

    // 处理错误
    if (!response.ok) {
      const errorText = await response.text()
      let errorMessage = 'Remove.bg API 调用失败'
      
      try {
        const errorJson = JSON.parse(errorText)
        errorMessage = errorJson.errors?.[0]?.title || errorMessage
      } catch {}

      if (response.status === 402) {
        return jsonResponse({ error: 'QUOTA_EXCEEDED', message: 'API 配额已用完' }, 503)
      }
      
      if (response.status === 400) {
        return jsonResponse({ error: 'INVALID_IMAGE', message: '无法处理该图片' }, 400)
      }

      return jsonResponse({ error: 'API_ERROR', message: errorMessage }, response.status)
    }

    // 返回处理后的图片
    const imageBuffer = await response.arrayBuffer()
    
    return new Response(imageBuffer, {
      headers: {
        'Content-Type': 'image/png',
        'Cache-Control': 'no-store',
      },
    })

  } catch (error) {
    console.error('Error:', error)
    return jsonResponse({ error: 'INTERNAL_ERROR', message: '服务器错误' }, 500)
  }
}

// 处理 OPTIONS 请求 (CORS)
export async function onRequestOptions() {
  return new Response(null, {
    headers: {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    },
  })
}

function jsonResponse(data, status) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      'Access-Control-Allow-Origin': '*',
    },
  })
}
