import React from "react"

export const Button = ({
	children,
	className = "",
	variant = "primary",
	size = "md",
	disabled = false,
	...props
}) => {
	const baseStyles =
		"inline-flex items-center justify-center rounded-lg font-medium transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2"

	const variants = {
		primary:
			"bg-blue-600 text-white hover:bg-blue-700 disabled:bg-blue-300",
		secondary:
			"bg-gray-600 text-white hover:bg-gray-700 disabled:bg-gray-300",
		outline:
			"border border-gray-300 text-gray-700 hover:bg-gray-50 disabled:text-gray-400 disabled:border-gray-200",
	}

	const sizes = {
		sm: "px-3 py-2 text-sm",
		md: "px-4 py-2.5 text-base",
		lg: "px-6 py-3 text-lg",
	}

	return (
		<button
			className={`
        ${baseStyles}
        ${variants[variant]}
        ${sizes[size]}
        ${disabled ? "cursor-not-allowed opacity-60" : ""}
        ${className}
      `}
			disabled={disabled}
			{...props}>
			{children}
		</button>
	)
}
