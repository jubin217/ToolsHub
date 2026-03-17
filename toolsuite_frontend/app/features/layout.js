import Link from "next/link"
import { Button } from "@/components/ui/Button"

export default function FeaturesLayout({ children }) {
	return (
		<div className='min-h-screen bg-gray-50'>
			<div className='max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8'>
				<div className='mb-6 flex items-center justify-between'>
					<Link href='/tools'>
						<Button variant='outline' size='sm'>
							← Back to All Tools
						</Button>
					</Link>

					{/* Usage info could be added here globally */}
					<div className='text-sm text-gray-500'>
						Many tools available without login!
					</div>
				</div>
				{children}
			</div>
		</div>
	)
}
