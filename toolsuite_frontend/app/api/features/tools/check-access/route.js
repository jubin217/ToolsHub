export async function POST(request) {
  try {
    const body = await request.json()
    const { tool_slug } = body

    const response = await fetch(
      `${process.env.DJANGO_API_URL}/api/features/tools/check-access/`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ tool_slug }),
      }
    )

    if (!response.ok) {
      // If Django returns an error, check if it's because tool doesn't exist
      if (response.status === 404) {
        return Response.json(
          { error: 'Tool not found', allowed: false },
          { status: 404 }
        )
      }
      throw new Error(`HTTP error! status: ${response.status}`)
    }

    const data = await response.json()
    return Response.json(data)
  } catch (error) {
    console.error('Error checking tool access:', error)
    return Response.json(
      { error: 'Failed to check tool access', allowed: false },
      { status: 500 }
    )
  }
}