'use client'

import { FileConverter } from '@/components/features/FileConverter'
import { ToolAccessGuard } from '@/components/features/ToolAccessGuard'

export default function FileConverterPage() {
  return (
    <ToolAccessGuard toolSlug="file-converter">
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <FileConverter />
        </div>
      </div>
    </ToolAccessGuard>
  )
}