"use client"

import { useState } from "react"
import { useAuth } from "@/contexts/AuthContext"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import Link from "next/link"

export default function LoginPage() {
	const [email, setEmail] = useState("")
	const [password, setPassword] = useState("")
	const [error, setError] = useState("")
	const [loading, setLoading] = useState(false)

	const { login } = useAuth()
	const router = useRouter()

	const handleSubmit = async (e) => {
		e.preventDefault()
		setError("")
		setLoading(true)

		try {
			const result = await login(email, password)
			if (result.success) {
				// ✅ SUCCESS: Redirect to tools page
				router.push("/tools")
			} else {
				setError(
					result.error ||
						"Login failed. Please check your credentials."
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
						Sign in to your account
					</h2>
					<p className='mt-2 text-center text-sm text-gray-600'>
						Access your tools and continue where you left off
					</p>
				</div>
				<form className='mt-8 space-y-6' onSubmit={handleSubmit}>
					{error && (
						<div className='bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded text-sm'>
							{error}
						</div>
					)}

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
						placeholder='Enter your password'
					/>

					<Button type='submit' className='w-full' disabled={loading}>
						{loading ? "Signing in..." : "Sign in"}
					</Button>

					<div className='text-center'>
						<Link
							href='/auth/register'
							className='text-blue-600 hover:text-blue-500 text-sm'>
							Don&apos;t have an account? Sign up
						</Link>
					</div>
				</form>
			</div>
		</div>
	)
}
