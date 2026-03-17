"use client"

import { useState } from "react"
import { Card, CardContent, CardHeader } from "@/components/ui/Card"
import { Button } from "@/components/ui/Button"
import { FileUpload } from "@/components/ui/FileUpload"
import { LoadingSpinner } from "@/components/ui/LoadingSpinner"
import { useApi } from "@/lib/hooks/useApi"

export default function MetadataCleaner() {
	const [selectedFile, setSelectedFile] = useState(null)
	const [metadata, setMetadata] = useState(null)
	const [cleanedFile, setCleanedFile] = useState(null)
	const { loading, error, uploadFile } = useApi()

	const handleFileSelect = (file) => {
		setSelectedFile(file)
		setMetadata(null)
		setCleanedFile(null)
	}

	const analyzeMetadata = async () => {
		if (!selectedFile) return

		try {
			const data = await uploadFile(
				"/tools/metadata/analyze",
				selectedFile
			)
			setMetadata(data.metadata)
		} catch (err) {
			// Error handled by hook
		}
	}

	const cleanMetadata = async () => {
		if (!selectedFile) return

		try {
			const data = await uploadFile("/tools/metadata/clean", selectedFile)
			setCleanedFile(data.cleanedFile)
		} catch (err) {
			// Error handled by hook
		}
	}

	const downloadCleanedFile = () => {
		if (cleanedFile?.url) {
			const link = document.createElement("a")
			link.href = cleanedFile.url
			link.download = `cleaned-${selectedFile.name}`
			link.click()
		}
	}

	return (
		<div className='max-w-4xl mx-auto space-y-8'>
			{/* Header */}
			<div className='text-center'>
				<h1 className='text-4xl font-bold text-gray-900 mb-4'>
					📄 Metadata Cleaner
				</h1>
				<p className='text-lg text-gray-600'>
					Remove hidden metadata from your files to protect your
					privacy
				</p>
			</div>

			{/* File Upload Section */}
			<Card>
				<CardHeader>
					<h2 className='text-xl font-semibold'>Upload File</h2>
				</CardHeader>
				<CardContent>
					<FileUpload
						onFileSelect={handleFileSelect}
						acceptedTypes='.jpg,.jpeg,.png,.pdf,.mp4,.mov'
						maxSize={50 * 1024 * 1024} // 50MB
					/>

					{selectedFile && (
						<div className='mt-4 p-4 bg-green-50 rounded-lg'>
							<p className='text-green-800'>
								<strong>Selected:</strong> {selectedFile.name}(
								{(selectedFile.size / 1024 / 1024).toFixed(2)}{" "}
								MB)
							</p>
						</div>
					)}
				</CardContent>
			</Card>

			{/* Actions Section */}
			{selectedFile && !cleanedFile && (
				<Card>
					<CardHeader>
						<h2 className='text-xl font-semibold'>Actions</h2>
					</CardHeader>
					<CardContent className='space-y-4'>
						{error && (
							<div className='bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded'>
								{error}
							</div>
						)}

						<div className='flex flex-col sm:flex-row gap-4'>
							<Button
								onClick={analyzeMetadata}
								disabled={loading}
								className='flex-1'>
								{loading ? (
									<LoadingSpinner size='sm' />
								) : (
									"Analyze Metadata"
								)}
							</Button>
							<Button
								variant='outline'
								onClick={cleanMetadata}
								disabled={loading}
								className='flex-1'>
								{loading ? (
									<LoadingSpinner size='sm' />
								) : (
									"Clean & Download"
								)}
							</Button>
						</div>
					</CardContent>
				</Card>
			)}

			{/* Metadata Analysis Results */}
			{metadata && (
				<Card>
					<CardHeader>
						<h2 className='text-xl font-semibold'>
							Detected Metadata
						</h2>
					</CardHeader>
					<CardContent>
						<div className='space-y-3'>
							{Object.keys(metadata).map((key) => (
								<div
									key={key}
									className='flex justify-between items-start p-3 bg-gray-50 rounded'>
									<span className='font-medium capitalize'>
										{key.replace(/([A-Z])/g, " $1")}:
									</span>
									<span className='text-gray-700 text-right break-all'>
										{Array.isArray(metadata[key])
											? metadata[key].join(", ")
											: String(
													metadata[key] ||
														"Not available"
												)}
									</span>
								</div>
							))}
						</div>
					</CardContent>
				</Card>
			)}

			{/* Cleaned File Download */}
			{cleanedFile && (
				<Card>
					<CardHeader>
						<h2 className='text-xl font-semibold text-green-600'>
							✅ File Cleaned Successfully!
						</h2>
					</CardHeader>
					<CardContent className='space-y-4'>
						<p className='text-gray-600'>
							All metadata has been removed from your file. Your
							privacy is now protected.
						</p>
						<Button
							onClick={downloadCleanedFile}
							className='w-full'>
							Download Cleaned File
						</Button>
					</CardContent>
				</Card>
			)}

			{/* Information Section */}
			<Card>
				<CardHeader>
					<h2 className='text-xl font-semibold'>About Metadata</h2>
				</CardHeader>
				<CardContent>
					<div className='space-y-4'>
						<div className='grid md:grid-cols-2 gap-6'>
							<div>
								<h3 className='font-medium mb-2'>
									What is Metadata?
								</h3>
								<p className='text-sm text-gray-600'>
									Metadata is hidden information stored in
									files that can include: camera settings, GPS
									locations, author names, creation dates, and
									software used.
								</p>
							</div>
							<div>
								<h3 className='font-medium mb-2'>
									Why Remove It?
								</h3>
								<p className='text-sm text-gray-600'>
									Removing metadata protects your privacy,
									prevents tracking, and ensures sensitive
									information isn&apos;t accidentally shared.
								</p>
							</div>
						</div>

						<div className='bg-yellow-50 border border-yellow-200 rounded-lg p-4'>
							<h4 className='font-medium text-yellow-800 mb-1'>
								Supported Files
							</h4>
							<p className='text-sm text-yellow-700'>
								Images (JPEG, PNG), PDF documents, Videos (MP4,
								MOV)
							</p>
						</div>
					</div>
				</CardContent>
			</Card>
		</div>
	)
}
