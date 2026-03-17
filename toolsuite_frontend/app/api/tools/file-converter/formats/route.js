import { NextResponse } from 'next/server'

const DJANGO_API_URL = process.env.NEXT_PUBLIC_DJANGO_API_URL || 'http://localhost:8000'

export async function GET() {
  try {
    const response = await fetch(`${DJANGO_API_URL}/api/tools/file-converter/formats/`)
    
    if (!response.ok) {
      throw new Error('Failed to fetch supported formats')
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error fetching formats:', error)
    return NextResponse.json(
      { error: 'Failed to fetch supported formats' },
      { status: 500 }
    )
  }
}