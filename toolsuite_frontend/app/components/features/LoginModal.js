import { useState } from "react"
import { useAuth } from "@/contexts/AuthContext"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"

const LoginModal = ({ isOpen, onClose, redirectTo }) => {
	const { login, register, loading } = useAuth()
	const [isLogin, setIsLogin] = useState(true)
	const [formData, setFormData] = useState({
		email: "",
		password: "",
		name: "",
	})
	const [error, setError] = useState("")

	const handleSubmit = async (e) => {
		e.preventDefault()
		setError("")

		try {
			if (isLogin) {
				await login(formData.email, formData.password)
			} else {
				await register(formData.name, formData.email, formData.password)
			}
			onClose()
			// Redirect will be handled by auth context
		} catch (err) {
			setError(err.message || "Authentication failed")
		}
	}

	if (!isOpen) return null

	return (
		<div className='fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4'>
			<div className='bg-white rounded-lg max-w-md w-full p-6'>
				<h2 className='text-2xl font-bold mb-4'>
					{isLogin ? "Login to Continue" : "Create Your Account"}
				</h2>

				{error && (
					<div className='bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded mb-4'>
						{error}
					</div>
				)}

				<form onSubmit={handleSubmit} className='space-y-4'>
					{!isLogin && (
						<Input
							label='Full Name'
							type='text'
							value={formData.name}
							onChange={(e) =>
								setFormData({
									...formData,
									name: e.target.value,
								})
							}
							required
						/>
					)}

					<Input
						label='Email Address'
						type='email'
						value={formData.email}
						onChange={(e) =>
							setFormData({ ...formData, email: e.target.value })
						}
						required
					/>

					<Input
						label='Password'
						type='password'
						value={formData.password}
						onChange={(e) =>
							setFormData({
								...formData,
								password: e.target.value,
							})
						}
						required
					/>

					<div className='flex space-x-3'>
						<Button
							type='submit'
							className='flex-1'
							disabled={loading}>
							{loading
								? "Please wait..."
								: isLogin
									? "Login"
									: "Sign Up"}
						</Button>

						<Button
							type='button'
							variant='outline'
							onClick={onClose}>
							Cancel
						</Button>
					</div>
				</form>

				<div className='mt-4 text-center'>
					<button
						onClick={() => setIsLogin(!isLogin)}
						className='text-primary-600 hover:text-primary-500 text-sm'>
						{isLogin
							? "Don't have an account? Sign up"
							: "Already have an account? Login"}
					</button>
				</div>

				<div className='mt-4 p-3 bg-blue-50 rounded-lg'>
					<h4 className='font-semibold text-blue-800 mb-1'>
						Benefits of creating an account:
					</h4>
					<ul className='text-sm text-blue-700 space-y-1'>
						<li>• Save your tool results and history</li>
						<li>• Higher usage limits</li>
						<li>• Access to more tools</li>
						<li>• Sync across devices</li>
					</ul>
				</div>
			</div>
		</div>
	)
}

export default LoginModal
