import { useState } from "react"

export const useApi = () => {
	const [loading, setLoading] = useState(false)
	const [error, setError] = useState(null)

	const callApi = async (endpoint, options = {}) => {
		setLoading(true)
		setError(null)

		try {
			const token = localStorage.getItem("token")
			const defaultOptions = {
				headers: {
					"Content-Type": "application/json",
					...(token && { Authorization: `Bearer ${token}` }),
					...options.headers,
				},
			}

			const response = await fetch(`/api${endpoint}`, {
				...defaultOptions,
				...options,
			})

			if (!response.ok) {
				throw new Error(`API error: ${response.status}`)
			}

			const data = await response.json()
			return data
		} catch (err) {
			setError(err.message)
			throw err
		} finally {
			setLoading(false)
		}
	}

	const uploadFile = async (endpoint, file, additionalData = {}) => {
		setLoading(true)
		setError(null)

		try {
			const token = localStorage.getItem("token")
			const formData = new FormData()
			formData.append("file", file)

			// Append additional data
			Object.keys(additionalData).forEach((key) => {
				formData.append(key, additionalData[key])
			})

			const response = await fetch(`/api${endpoint}`, {
				method: "POST",
				headers: {
					...(token && { Authorization: `Bearer ${token}` }),
				},
				body: formData,
			})

			if (!response.ok) {
				throw new Error(`Upload failed: ${response.status}`)
			}

			const data = await response.json()
			return data
		} catch (err) {
			setError(err.message)
			throw err
		} finally {
			setLoading(false)
		}
	}

	return {
		loading,
		error,
		callApi,
		uploadFile,
	}
}
