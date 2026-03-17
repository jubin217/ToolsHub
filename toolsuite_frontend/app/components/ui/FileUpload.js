"use client"

import { useState, useRef } from "react"
import { cn } from "@/lib/utils/cn"

export const FileUpload = ({
	onFileSelect,
	acceptedTypes = "*",
	maxSize = 10 * 1024 * 1024,
	multiple = false,
	className,
}) => {
	const [isDragging, setIsDragging] = useState(false)
	const [error, setError] = useState("")
	const fileInputRef = useRef()

	const handleDragOver = (e) => {
		e.preventDefault()
		setIsDragging(true)
	}

	const handleDragLeave = (e) => {
		e.preventDefault()
		setIsDragging(false)
	}

	const handleDrop = (e) => {
		e.preventDefault()
		setIsDragging(false)
		const files = Array.from(e.dataTransfer.files)
		handleFiles(files)
	}

	const handleFileInput = (e) => {
		const files = Array.from(e.target.files)
		handleFiles(files)
	}

	const handleFiles = (files) => {
		setError("")

		if (!multiple && files.length > 1) {
			setError("Please select only one file")
			return
		}

		const validFiles = files.filter((file) => {
			if (file.size > maxSize) {
				setError(
					`File ${file.name} exceeds maximum size of ${maxSize / 1024 / 1024}MB`
				)
				return false
			}
			return true
		})

		if (validFiles.length > 0) {
			onFileSelect(multiple ? validFiles : validFiles[0])
		}
	}

	const openFileDialog = () => {
		fileInputRef.current?.click()
	}

	return (
		<div className={cn("space-y-4", className)}>
			<div
				className={cn(
					"border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors",
					isDragging
						? "border-primary-500 bg-primary-50"
						: "border-gray-300 hover:border-gray-400",
					error && "border-red-500"
				)}
				onDragOver={handleDragOver}
				onDragLeave={handleDragLeave}
				onDrop={handleDrop}
				onClick={openFileDialog}>
				<input
					ref={fileInputRef}
					type='file'
					className='hidden'
					accept={acceptedTypes}
					multiple={multiple}
					onChange={handleFileInput}
				/>

				<div className='text-4xl mb-4'>📁</div>
				<p className='text-lg font-medium text-gray-900 mb-2'>
					Drop files here or click to upload
				</p>
				<p className='text-sm text-gray-500'>
					{multiple ? "Multiple files supported" : "Single file only"}{" "}
					• Max {maxSize / 1024 / 1024}MB
				</p>
				{acceptedTypes !== "*" && (
					<p className='text-xs text-gray-400 mt-2'>
						Accepted: {acceptedTypes}
					</p>
				)}
			</div>

			{error && (
				<div className='bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded'>
					{error}
				</div>
			)}
		</div>
	)
}
