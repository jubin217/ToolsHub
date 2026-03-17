"use client"

import Link from "next/link"
import { useAuth } from "@/contexts/AuthContext"
import { Button } from "../ui/Button"

export const Navbar = () => {
	const { user, logout, loading } = useAuth()


	// Show loading state or nothing while checking auth
	if (loading) {
		return (
			<nav className='bg-white shadow-sm'>
				<div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
					<div className='flex justify-between h-16'>
						<div className='flex items-center'>
							<Link
								href='/'
								className='flex-shrink-0 flex items-center'>
								<span className='text-xl font-bold text-primary-600'>
									ToolSuite
								</span>
							</Link>
						</div>
						<div className='flex items-center'>
							<span className='text-gray-500 text-sm'>
								Loading...
							</span>
						</div>
					</div>
				</div>
			</nav>
		)
	}

	return (
		<nav className='bg-white shadow-sm'>
			<div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
				<div className='flex justify-between h-16'>
					<div className='flex items-center'>
						<Link
							href='/'
							className='flex-shrink-0 flex items-center'>
							<span className='text-xl font-bold text-primary-600'>
								ToolSuite
							</span>
						</Link>
						<div className='hidden md:ml-6 md:flex md:space-x-8'>
							<Link
								href='/tools'
								className='text-gray-700 hover:text-primary-600 px-3 py-2 text-sm font-medium'>
								All Tools
							</Link>
							<Link
								href='/features'
								className='text-gray-700 hover:text-primary-600 px-3 py-2 text-sm font-medium'>
								Features
							</Link>
						</div>
					</div>

					<div className='flex items-center space-x-4'>
						{user ? (
							<>
								<span className='text-gray-700 text-sm'>
									👋 Hello, {user.first_name || user.email}
								</span>
								<span
									className={`px-2 py-1 rounded text-xs font-medium ${
										user.plan === "premium"
											? "bg-yellow-100 text-yellow-800"
											: "bg-blue-100 text-blue-800"
									}`}>
									{user.plan === "premium"
										? "⭐ Premium"
										: "Free"}
								</span>
								<Button
									variant='outline'
									size='sm'
									onClick={logout}>
									Logout
								</Button>
							</>
						) : (
							<>
								<Link href='/auth/login'>
									<Button variant='outline' size='sm'>
										Login
									</Button>
								</Link>
								<Link href='/auth/register'>
									<Button size='sm'>Sign Up</Button>
								</Link>
							</>
						)}
					</div>
				</div>
			</div>
		</nav>
	)
}
