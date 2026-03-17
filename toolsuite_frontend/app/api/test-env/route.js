import { NextResponse } from 'next/server'

export async function GET() {
  return NextResponse.json({
    DJANGO_API_URL: process.env.DJANGO_API_URL,
    NEXT_PUBLIC_DJANGO_API_URL: process.env.NEXT_PUBLIC_DJANGO_API_URL,
    NODE_ENV: process.env.NODE_ENV
  })
}