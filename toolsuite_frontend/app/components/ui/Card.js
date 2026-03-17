import React from "react"
import { cn } from "../../lib/utils/cn"

export const Card = ({ children, className, ...props }) => {
	return (
		<div
			className={cn(
				"bg-white border border-gray-200 rounded-lg shadow-sm",
				className
			)}
			{...props}>
			{children}
		</div>
	)
}

export const CardHeader = ({ children, className }) => {
	return (
		<div className={cn("p-6 border-b border-gray-200", className)}>
			{children}
		</div>
	)
}

export const CardContent = ({ children, className }) => {
	return <div className={cn("p-6", className)}>{children}</div>
}
