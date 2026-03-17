export async function POST(request) {
	try {
		const body = await request.json()

		const response = await fetch(
			`${process.env.DJANGO_API_URL}/api/features/tools/save-result/`,
			{
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify(body),
			}
		)

		if (!response.ok) {
			throw new Error("Failed to save result")
		}

		const data = await response.json()
		return Response.json(data)
	} catch (error) {
		return Response.json({ error: error.message }, { status: 500 })
	}
}
