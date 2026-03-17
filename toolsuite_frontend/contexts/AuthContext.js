"use client"

import React, { createContext, useContext, useState, useEffect } from "react"

const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
	const [user, setUser] = useState(null)
	const [loading, setLoading] = useState(true)

	useEffect(() => {
		checkExistingSession()
	}, [])

	const checkExistingSession = async () => {
		try {
			const token = localStorage.getItem("access_token")
			if (token) {
				const response = await fetch("/api/auth/verify/", {
					headers: {
						Authorization: `Bearer ${token}`,
						"Content-Type": "application/json",
					},
				})

				if (response.ok) {
					const userData = await response.json()
					setUser(userData)
				} else {
					// Token invalid, clear storage
					localStorage.removeItem("access_token")
					localStorage.removeItem("refresh_token")
				}
			}
		} catch (error) {
			console.error("Session check failed:", error)
		} finally {
			setLoading(false)
		}
	}

	const login = async (email, password) => {
		try {
			const response = await fetch("/api/auth/login/", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ email, password }),
			})

			const data = await response.json()

			if (!response.ok) {
				throw new Error(data.detail || data.error || "Login failed")
			}

			// Store tokens
			localStorage.setItem("access_token", data.access)
			localStorage.setItem("refresh_token", data.refresh)

			setUser(data.user)
			return { success: true }
		} catch (error) {
			return { success: false, error: error.message }
		}
	}

	const register = async (name, email, password) => {
		try {
			const [firstName, ...lastNameParts] = name.split(" ")
			const lastName = lastNameParts.join(" ") || ""

			const response = await fetch("/api/auth/register/", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					first_name: firstName,
					last_name: lastName,
					email,
					password,
					password2: password,
				}),
			})

			const data = await response.json()

			if (!response.ok) {
				throw new Error(
					data.email?.[0] ||
						data.password?.[0] ||
						data.detail ||
						"Registration failed"
				)
			}

			localStorage.setItem("access_token", data.access)
			localStorage.setItem("refresh_token", data.refresh)

			setUser(data.user)
			return { success: true }
		} catch (error) {
			return { success: false, error: error.message }
		}
	}

	const logout = () => {
		localStorage.removeItem("access_token")
		localStorage.removeItem("refresh_token")
		setUser(null)
	}

	const value = {
		user,
		login,
		register,
		logout,
		loading,
	}

	return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => {
	const context = useContext(AuthContext)
	if (!context) {
		throw new Error("useAuth must be used within an AuthProvider")
	}
	return context
}
