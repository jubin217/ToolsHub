import { Noto_Sans } from "next/font/google"
import "./globals.css"
import { AuthProvider } from "../contexts/AuthContext"
import { Navbar } from "./components/layout/Navbar"

const notoSans = Noto_Sans({
	subsets: ["latin"],
	display: "swap",
	weight: ["300", "400", "500", "600", "700"],
	variable: "--font-noto-sans",
})
export const metadata = {
	title: "ToolSuite - All-in-One Productivity Tools",
	description:
		"Access powerful tools for productivity, security, and document processing",
}

export default function RootLayout({ children }) {
	return (
		<html lang='en'>
			<body className='font-sans'>
				<AuthProvider>
					<div className='min-h-screen bg-gray-50'>
						<Navbar />
						<main>{children}</main>
					</div>
				</AuthProvider>
			</body>
		</html>
	)
}
