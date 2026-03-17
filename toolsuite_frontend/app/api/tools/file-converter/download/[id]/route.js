import { NextResponse } from 'next/server'

const DJANGO_API_URL = process.env.NEXT_PUBLIC_DJANGO_API_URL || 'http://localhost:8000'

export async function GET(request, { params }) {
  try {
    const { id } = await params
    
    const response = await fetch(`${DJANGO_API_URL}/api/tools/file-converter/download/${id}/`)
    
    if (!response.ok) {
      throw new Error('Download failed')
    }

    // Get the file blob and filename
    const blob = await response.blob()
    const filename = response.headers.get('content-disposition')?.split('filename=')[1]?.replace(/"/g, '') || 'converted-file'
    
    return new NextResponse(blob, {
      headers: {
        'Content-Type': 'application/octet-stream',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    })
  } catch (error) {
    console.error('Error downloading file:', error)
    return NextResponse.json(
      { error: 'Download failed' },
      { status: 500 }
    )
  }
}