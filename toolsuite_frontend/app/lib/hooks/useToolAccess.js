import { useState } from "react"
import { useAuth } from "../../../contexts/AuthContext"
import { useFeatureManagement } from "./useFeatureManagement"

export const useToolAccess = (toolSlug) => {
	const { user } = useAuth()
	const {
		checkToolAccess,
		trackGuestUsage,
		saveToolResult,
		getToolUsageInfo,
	} = useFeatureManagement()

	const [accessInfo, setAccessInfo] = useState(null)
	const [usageInfo, setUsageInfo] = useState(null)
	const [checking, setChecking] = useState(false)

	// Check access and usage for a specific tool
	const checkAccess = async (action = "use") => {
		setChecking(true)
		try {
			const accessResult = await checkToolAccess(toolSlug, action)
			const usageResult = await getToolUsageInfo(toolSlug)

			setAccessInfo(accessResult)
			setUsageInfo(usageResult?.usage_info || null)

			return {
				...accessResult,
				usageInfo: usageResult?.usage_info || null,
			}
		} catch (err) {
			const errorResult = {
				can_access: false,
				message: "Error checking access",
				usageInfo: null,
			}
			setAccessInfo(errorResult)
			return errorResult
		} finally {
			setChecking(false)
		}
	}

	// Track usage (for guest users)
	const trackUsage = async () => {
		if (!user) {
			return await trackGuestUsage(toolSlug)
		}
		return { success: true }
	}

	// Save result (for logged-in users)
	const saveResult = async (resultData, files = [], inputData = {}) => {
		return await saveToolResult(toolSlug, resultData, files, inputData)
	}

	return {
		accessInfo,
		usageInfo,
		checking,
		checkAccess,
		trackUsage,
		saveResult,
		canAccess: accessInfo?.can_access || false,
		accessMessage: accessInfo?.message || "",
		requiresLogin: accessInfo?.requires_login || false,
	}
}
