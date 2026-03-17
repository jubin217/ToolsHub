'use client'

import { LinkSafetyChecker } from '../../components/features/LinkSafetyChecker'
import { ToolAccessGuard } from '../../components/features/ToolAccessGuard'

export default function LinkSafetyCheckerPage() {
  return (
    <ToolAccessGuard toolSlug="link-safety-checker">
      <div className="min-h-screen bg-gray-50 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <LinkSafetyChecker />
        </div>
      </div>
    </ToolAccessGuard>
  )
}