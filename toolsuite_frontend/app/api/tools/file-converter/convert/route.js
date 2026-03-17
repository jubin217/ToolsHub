import { NextResponse } from 'next/server'

const DJANGO_API_URL = process.env.NEXT_PUBLIC_DJANGO_API_URL || 'http://localhost:8000'

export async function POST(request) {
  try {
    const formData = await request.formData()
    
    const response = await fetch(`${DJANGO_API_URL}/api/tools/file-converter/convert/`, {
      method: 'POST',
      body: formData,
    })

    if (!response.ok) {
      const errorData = await response.json()
      throw new Error(errorData.error || 'Conversion failed')
    }

    const data = await response.json()
    return NextResponse.json(data)
  } catch (error) {
    console.error('Error converting file:', error)
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    )
  }
}