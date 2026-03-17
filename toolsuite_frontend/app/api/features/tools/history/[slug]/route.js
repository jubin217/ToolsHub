export async function GET(request, { params }) {
	try {
		const { slug } = params

		const response = await fetch(
			`${process.env.DJANGO_API_URL}/api/features/tools/history/${slug}/`,
			{
				headers: {
					"Content-Type": "application/json",
				},
			}
		)

		if (!response.ok) {
			throw new Error("Failed to fetch tool history")
		}

		const data = await response.json()
		return Response.json(data)
	} catch (error) {
		return Response.json({ error: error.message }, { status: 500 })
	}
}
