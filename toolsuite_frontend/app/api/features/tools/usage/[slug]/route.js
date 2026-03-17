import { NextResponse } from 'next/server'

const DJANGO_API_URL = process.env.NEXT_PUBLIC_DJANGO_API_URL || 'http://localhost:8000'

export async function GET(request, { params }) {
  try {
    const { slug } = await params
    console.log('🔄 Fetching usage for tool:', slug)
    
    const response = await fetch(
      `${DJANGO_API_URL}/api/features/tools/usage/${slug}/`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    )

    console.log('🔍 Usage API response status:', response.status)

    if (!response.ok) {
      return NextResponse.json({
        usage_count: 0,
        last_used: null,
        is_favorite: false
      })
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('❌ Error fetching tool usage:', error)
    return NextResponse.json({
      usage_count: 0,
      last_used: null,
      is_favorite: false
    })
  }
}