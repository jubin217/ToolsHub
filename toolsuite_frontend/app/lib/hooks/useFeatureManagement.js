import { useState, useEffect } from "react"

export const useFeatureManagement = () => {
	const [tools, setTools] = useState([])
	const [categories, setCategories] = useState([])
	const [loading, setLoading] = useState(false)
	const [error, setError] = useState(null)

	// Fetch all available tools for current user
	const fetchAvailableTools = async () => {
		setLoading(true)
		try {
			const response = await fetch("/api/features/tools/categorized/")
			const data = await response.json()

			if (response.ok) {
				setCategories(data.categories)
				const allTools = data.categories.flatMap(
					(category) => category.tools
				)
				setTools(allTools)
			} else {
				setError(data.error || "Failed to fetch tools")
			}
		} catch (err) {
			setError("Network error fetching tools")
		} finally {
			setLoading(false)
		}
	}

	// Check if user can access a specific tool
	const checkToolAccess = async (toolSlug, action = "use") => {
		try {
			const response = await fetch("/api/features/tools/check-access/", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					tool_slug: toolSlug,
					action: action,
				}),
			})

			const data = await response.json()
			return data
		} catch (err) {
			return {
				can_access: false,
				message: "Network error checking access",
			}
		}
	}

	// Track guest usage
	const trackGuestUsage = async (toolSlug) => {
		try {
			const response = await fetch("/api/features/tools/track-usage/", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({ tool_slug: toolSlug }),
			})

			return await response.json()
		} catch (err) {
			return { success: false, error: "Failed to track usage" }
		}
	}

	// Save tool result for logged-in users
	const saveToolResult = async (
		toolSlug,
		resultData,
		files = [],
		inputData = {}
	) => {
		try {
			const response = await fetch("/api/features/tools/save-result/", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
				},
				body: JSON.stringify({
					tool_slug: toolSlug,
					result_data: resultData,
					files: files,
					input_data: inputData,
				}),
			})

			return await response.json()
		} catch (err) {
			return { error: "Failed to save result" }
		}
	}

	// Get user's tool history
	const getToolHistory = async (toolSlug) => {
		try {
			const response = await fetch(
				`/api/features/tools/history/${toolSlug}/`
			)
			return await response.json()
		} catch (err) {
			return { error: "Failed to fetch history" }
		}
	}

	// Get specific tool usage info
	const getToolUsageInfo = async (toolSlug) => {
		try {
			const response = await fetch(
				`/api/features/tools/usage/${toolSlug}/`
			)
			if (response.ok) {
				return await response.json()
			}
			return null
		} catch (err) {
			return null
		}
	}

	useEffect(() => {
		fetchAvailableTools()
	}, [])

	return {
		tools,
		categories,
		loading,
		error,
		checkToolAccess,
		trackGuestUsage,
		saveToolResult,
		getToolHistory,
		getToolUsageInfo,
		refetchTools: fetchAvailableTools,
	}
}
