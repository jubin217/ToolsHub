import { NextResponse } from 'next/server'

// Use the public environment variable
const DJANGO_API_URL = process.env.NEXT_PUBLIC_DJANGO_API_URL || 'http://localhost:8000'

export async function GET() {
  try {
    console.log('🔄 Fetching categorized tools from Django...')
    console.log('🔍 Django API URL:', DJANGO_API_URL)
    
    const response = await fetch(
      `${DJANGO_API_URL}/api/features/tools/categorized/`,
      {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
      }
    )

    console.log('🔍 Django API response status:', response.status)

    if (!response.ok) {
      const errorText = await response.text()
      console.error('❌ Django API error:', errorText)
      throw new Error(`Django API returned ${response.status}: ${errorText}`)
    }

    const data = await response.json()
    console.log('✅ Successfully fetched categorized tools')
    
    return NextResponse.json(data)
  } catch (error) {
    console.error('❌ Error in categorized tools API:', error)
    return NextResponse.json(
      { 
        error: 'Failed to fetch tools',
        details: error.message 
      },
      { status: 500 }
    )
  }
}