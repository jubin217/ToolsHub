"use client"

import { useState, useEffect } from "react"
import { useAuth } from "@/contexts/AuthContext"
import Link from "next/link"
import { Button } from "@/components/ui/Button"
import { Input } from "@/components/ui/Input"
import { Card } from "@/components/ui/Card"
import { LoadingSpinner } from "@/components/ui/LoadingSpinner"
import { useFeatureManagement } from "@/lib/hooks/useFeatureManagement"

export default function ToolsPage() {
	const { user, logout, loading: authLoading } = useAuth()
	const { tools, loading: toolsLoading, error } = useFeatureManagement()
	const [searchTerm, setSearchTerm] = useState("")
	const [filteredTools, setFilteredTools] = useState([])

	useEffect(() => {
		if (tools) {
			const filtered = tools.filter(
				(tool) =>
					tool.name
						.toLowerCase()
						.includes(searchTerm.toLowerCase()) ||
					tool.description
						.toLowerCase()
						.includes(searchTerm.toLowerCase())
			)
			setFilteredTools(filtered)
		}
	}, [tools, searchTerm])

	if (authLoading || toolsLoading) {
		return (
			<div className='min-h-screen flex items-center justify-center'>
				<LoadingSpinner size='lg' />
				<span className='ml-2 text-gray-600'>Loading tools...</span>
			</div>
		)
	}

	const getAccessBadge = (tool) => {
		const badges = {
			public: {
				label: "No Login Needed",
				color: "bg-green-100 text-green-800",
			},
			registered: {
				label: "Free Account",
				color: "bg-blue-100 text-blue-800",
			},
			premium: {
				label: "Premium",
				color: "bg-orange-100 text-orange-800",
			},
			upcoming: {
				label: "Coming Soon",
				color: "bg-gray-100 text-gray-800",
			},
		}

		const badge = badges[tool.access_level] || badges.upcoming
		return (
			<span
				className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${badge.color}`}>
				{badge.label}
			</span>
		)
	}

	const canAccessTool = (tool) => {
		if (tool.access_level === "public") return true
		if (!user) return false
		if (tool.access_level === "registered") return true
		if (tool.access_level === "premium") return user.plan === "premium"
		return false
	}

	return (
		<div className='min-h-screen bg-gray-50 py-8'>
			<div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
				{/* User Status Header */}
				<div className='mb-8'>
					{user ? (
						<div className='bg-green-50 border border-green-200 rounded-lg p-4'>
							<div className='flex justify-between items-center'>
								<div>
									<span className='text-green-700 font-medium'>
										👋 Welcome back,{" "}
										{user.first_name || user.email}!
									</span>
									<span
										className={`ml-2 px-2 py-1 rounded text-xs font-medium ${
											user.plan === "premium"
												? "bg-yellow-100 text-yellow-800"
												: "bg-blue-100 text-blue-800"
										}`}>
										{user.plan === "premium"
											? "⭐ Premium Member"
											: "Free Account"}
									</span>
								</div>
								<div className='flex items-center space-x-4'>
									<span className='text-sm text-gray-600'>
										Usage: {user.monthly_usage}/
										{user.usage_limit}
									</span>
									<Button
										variant='outline'
										size='sm'
										onClick={logout}>
										Logout
									</Button>
								</div>
							</div>
						</div>
					) : (
						<div className='bg-blue-50 border border-blue-200 rounded-lg p-4'>
							<div className='flex justify-between items-center'>
								<div>
									<span className='text-blue-700 font-medium'>
										🔓 Create a free account to access more
										tools!
									</span>
									<p className='text-blue-600 text-sm mt-1'>
										Unlock registered tools and save your
										results
									</p>
								</div>
								<div className='flex space-x-2'>
									<Link href='/auth/login'>
										<Button variant='outline' size='sm'>
											Sign In
										</Button>
									</Link>
									<Link href='/auth/register'>
										<Button size='sm'>
											Create Free Account
										</Button>
									</Link>
								</div>
							</div>
						</div>
					)}
				</div>

				{/* Page Header */}
				<div className='text-center mb-8'>
					<h1 className='text-4xl font-bold text-gray-900 mb-4'>
						Productivity Tools
					</h1>
					<p className='text-xl text-gray-600 max-w-3xl mx-auto'>
						Access our suite of tools to boost your productivity.
						Some tools require a free account or premium
						subscription.
					</p>
				</div>

				{/* Search */}
				<div className='max-w-md mx-auto mb-8'>
					<Input
						type='text'
						placeholder='Search tools...'
						value={searchTerm}
						onChange={(e) => setSearchTerm(e.target.value)}
						className='w-full'
					/>
				</div>

				{/* Tools Grid */}
				<div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'>
					{filteredTools.map((tool) => (
						<Card
							key={tool.slug}
							className='p-6 hover:shadow-lg transition-shadow'>
							<div className='flex justify-between items-start mb-3'>
								<h3 className='text-lg font-semibold text-gray-900'>
									{tool.name}
								</h3>
								{getAccessBadge(tool)}
							</div>

							<p className='text-gray-600 mb-4 flex-grow'>
								{tool.description}
							</p>

							<div className='flex justify-between items-center'>
								{canAccessTool(tool) ? (
									<Link href={`/features/${tool.slug}`}>
										<Button>
											{tool.access_level === "upcoming"
												? "Coming Soon"
												: "Use Tool"}
										</Button>
									</Link>
								) : (
									<div className='text-sm text-gray-500'>
										{!user &&
											tool.access_level ===
												"registered" &&
											"Sign in required"}
										{!user &&
											tool.access_level === "premium" &&
											"Sign in required"}
										{user &&
											tool.access_level === "premium" &&
											"Upgrade to premium"}
									</div>
								)}

								{tool.is_new && (
									<span className='bg-red-100 text-red-800 text-xs px-2 py-1 rounded'>
										New
									</span>
								)}
							</div>
						</Card>
					))}
				</div>

				{filteredTools.length === 0 && (
					<div className='text-center py-12'>
						<p className='text-gray-500 text-lg'>
							No tools found matching your search.
						</p>
					</div>
				)}
			</div>
		</div>
	)
}
