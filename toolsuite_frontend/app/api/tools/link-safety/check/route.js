import { NextResponse } from 'next/server'

const DJANGO_API_URL = process.env.NEXT_PUBLIC_DJANGO_API_URL || 'http://localhost:8000'

export async function POST(request) {
  try {
    console.log('🔄 Link Safety Check API called')
    
    const body = await request.json()
    const { url } = body
    
    console.log('🔍 Checking URL:', url)

    const response = await fetch(
      `${DJANGO_API_URL}/api/tools/link-safety/check/`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url }),
      }
    )

    console.log('🔍 Django API response status:', response.status)

    if (!response.ok) {
      const errorText = await response.text()
      console.error('❌ Django API error:', errorText)
      throw new Error(`Safety check failed: ${response.status}`)
    }

    const data = await response.json()
    console.log('✅ Safety check successful:', data)
    
    return NextResponse.json(data)
  } catch (error) {
    console.error('❌ Error in link safety check:', error)
    return NextResponse.json(
      { 
        error: 'Failed to check link safety',
        details: error.message 
      },
      { status: 500 }
    )
  }
}