"use client"

import { useState } from "react"
import { useAuth } from "@/contexts/AuthContext"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import Link from "next/link"

export default function RegisterPage() {
	const [name, setName] = useState("")
	const [email, setEmail] = useState("")
	const [password, setPassword] = useState("")
	const [confirmPassword, setConfirmPassword] = useState("")
	const [error, setError] = useState("")
	const [loading, setLoading] = useState(false)

	const { register } = useAuth()
	const router = useRouter()

	const handleSubmit = async (e) => {
		e.preventDefault()
		setError("")

		// Validation
		if (password !== confirmPassword) {
			setError("Passwords do not match")
			return
		}

		if (password.length < 6) {
			setError("Password must be at least 6 characters")
			return
		}

		setLoading(true)

		try {
			const result = await register(name, email, password)
			if (result.success) {
				// ✅ SUCCESS: Redirect to tools page
				router.push("/tools")
			} else {
				setError(
					result.error || "Registration failed. Please try again."
				)
			}
		} catch (err) {
			setError("An unexpected error occurred. Please try again.")
		} finally {
			setLoading(false)
		}
	}

	return (
		<div className='min-h-screen flex items-center justify-center bg-gray-50 py-12 px-4 sm:px-6 lg:px-8'>
			<div className='max-w-md w-full space-y-8'>
				<div>
					<h2 className='mt-6 text-center text-3xl font-extrabold text-gray-900'>
						Create your account
					</h2>
					<p className='mt-2 text-center text-sm text-gray-600'>
						Join ToolSuite and access powerful productivity tools
					</p>
				</div>
				<form className='mt-8 space-y-6' onSubmit={handleSubmit}>
					{error && (
						<div className='bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded text-sm'>
							{error}
						</div>
					)}

					<Input
						label='Full Name'
						type='text'
						value={name}
						onChange={(e) => setName(e.target.value)}
						required
						placeholder='Enter your full name'
					/>

					<Input
						label='Email address'
						type='email'
						value={email}
						onChange={(e) => setEmail(e.target.value)}
						required
						placeholder='Enter your email'
					/>

					<Input
						label='Password'
						type='password'
						value={password}
						onChange={(e) => setPassword(e.target.value)}
						required
						placeholder='At least 6 characters'
					/>

					<Input
						label='Confirm Password'
						type='password'
						value={confirmPassword}
						onChange={(e) => setConfirmPassword(e.target.value)}
						required
						placeholder='Confirm your password'
					/>

					<Button
						type='submit'
						className='w-full'
						disabled={loading}>
						{loading ? "Creating account..." : "Create account"}
					</Button>

					<div className='text-center'>
						<Link
							href='/auth/login'
							className='text-blue-600 hover:text-blue-500 text-sm'>
							Already have an account? Sign in
						</Link>
					</div>
				</form>
			</div>
		</div>
	)
}
