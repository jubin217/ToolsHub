import Link from "next/link"
import { Button } from "./components/ui/Button"

const toolCategories = [
	{
		name: "AI Tools",
		description: "Smart AI-powered tools for content and analysis",
		icon: "🤖",
		tools: ["AI Notes Maker", "Resume Analyzer", "Hashtag Generator"],
		color: "bg-purple-50 border-purple-200",
	},
	{
		name: "Privacy Tools",
		description: "Secure your data and maintain privacy",
		icon: "🛡️",
		tools: ["Link Safety Checker", "Metadata Cleaner", "File Encryptor"],
		color: "bg-blue-50 border-blue-200",
	},
	{
		name: "Document Tools",
		description: "Process and manage your documents efficiently",
		icon: "📄",
		tools: ["PDF Editor", "Format Converter", "Citation Generator"],
		color: "bg-green-50 border-green-200",
	},
]

export default function HomePage() {
	return (
		<div className='min-h-screen'>
			{/* Hero Section */}
			<section className='bg-white'>
				<div className='max-w-7xl mx-auto py-16 px-4 sm:px-6 lg:px-8 text-center'>
					<h1 className='text-4xl md:text-6xl font-bold text-gray-900 mb-6'>
						All Your Essential
						<span className='text-primary-600'> Tools</span> in One
						Place
					</h1>
					<p className='text-xl text-gray-600 mb-8 max-w-3xl mx-auto'>
						Access powerful productivity tools for security,
						document processing, and AI-powered features. Streamline
						your workflow with our all-in-one suite.
					</p>
					<div className='space-x-4'>
						<Link href='/tools'>
							<Button size='lg'>Explore Tools</Button>
						</Link>
						<Link href='/auth/register'>
							<Button variant='outline' size='lg'>
								Get Started Free
							</Button>
						</Link>
					</div>
				</div>
			</section>

			{/* Categories Section */}
			<section className='py-16 bg-gray-50'>
				<div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
					<div className='text-center mb-12'>
						<h2 className='text-3xl font-bold text-gray-900 mb-4'>
							Tool Categories
						</h2>
						<p className='text-lg text-gray-600'>
							Organized tools for every need
						</p>
					</div>

					<div className='grid md:grid-cols-3 gap-8'>
						{toolCategories.map((category) => (
							<div
								key={category.name}
								className={`${category.color} border rounded-lg p-6 hover:shadow-md transition-shadow`}>
								<div className='text-4xl mb-4'>
									{category.icon}
								</div>
								<h3 className='text-xl font-semibold text-gray-900 mb-2'>
									{category.name}
								</h3>
								<p className='text-gray-600 mb-4'>
									{category.description}
								</p>
								<ul className='text-sm text-gray-500 space-y-1'>
									{category.tools.map((tool) => (
										<li key={tool}>• {tool}</li>
									))}
								</ul>
								<Link
									href={`/tools/${category.name.toLowerCase().replace(" ", "-")}`}>
									<Button
										variant='outline'
										className='w-full mt-4'>
										Explore {category.name}
									</Button>
								</Link>
							</div>
						))}
					</div>
				</div>
			</section>

			{/* Features Section */}
			<section className='py-16 bg-white'>
				<div className='max-w-7xl mx-auto px-4 sm:px-6 lg:px-8'>
					<div className='text-center mb-12'>
						<h2 className='text-3xl font-bold text-gray-900 mb-4'>
							Why Choose ToolSuite?
						</h2>
					</div>
					<div className='grid md:grid-cols-3 gap-8'>
						<div className='text-center'>
							<div className='text-3xl mb-4'>⚡</div>
							<h3 className='text-xl font-semibold mb-2'>
								Fast & Efficient
							</h3>
							<p className='text-gray-600'>
								Process files and data quickly with optimized
								tools
							</p>
						</div>
						<div className='text-center'>
							<div className='text-3xl mb-4'>🔒</div>
							<h3 className='text-xl font-semibold mb-2'>
								Secure & Private
							</h3>
							<p className='text-gray-600'>
								Your data is protected with enterprise-grade
								security
							</p>
						</div>
						<div className='text-center'>
							<div className='text-3xl mb-4'>🎯</div>
							<h3 className='text-xl font-semibold mb-2'>
								All-in-One
							</h3>
							<p className='text-gray-600'>
								No need to switch between multiple applications
							</p>
						</div>
					</div>
				</div>
			</section>
		</div>
	)
}
