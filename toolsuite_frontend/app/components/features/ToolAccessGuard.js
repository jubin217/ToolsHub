'use client'

import { useEffect, useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { useFeatureManagement } from '@/lib/hooks/useFeatureManagement'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'

export const ToolAccessGuard = ({ children, toolSlug }) => {
  const { user, loading: authLoading } = useAuth()
  const { tools, loading: toolsLoading, error: toolsError } = useFeatureManagement()
  const [accessCheck, setAccessCheck] = useState({ 
    allowed: false, 
    loading: true, 
    error: null,
    tool: null 
  })

  useEffect(() => {
    const checkAccess = async () => {
      if (authLoading) {
        return
      }

      try {
        console.log('🔍 Checking access for tool:', toolSlug)
        console.log('📊 All tools from API:', tools)
        
        // Find the tool in the tools list
        const tool = tools?.find(t => t.slug === toolSlug)
        
        console.log('🎯 Found tool object:', tool)

        if (!tool) {
          setAccessCheck({
            allowed: false,
            loading: false,
            error: 'Tool not found. It may not be configured in the system yet.',
            tool: null
          })
          return
        }

        // FIX: Handle missing is_active field - assume true if undefined
        const isToolActive = tool.is_active !== undefined ? tool.is_active : true
        console.log('🔍 Tool is_active value:', tool.is_active)
        console.log('🔍 Using is_active (with fallback):', isToolActive)

        if (!isToolActive) {
          setAccessCheck({
            allowed: false,
            loading: false,
            error: 'This tool is temporarily unavailable.',
            tool: { ...tool, is_active: isToolActive }
          })
          return
        }

        // Check access based on tool access level and user status
        let allowed = false
        let message = ''

        switch (tool.access_level) {
          case 'public':
            allowed = true
            console.log('✅ Public tool - access granted')
            break
          
          case 'registered':
            allowed = !!user
            message = !user ? 'This tool requires a free account. Please sign in or register.' : ''
            console.log('🔐 Registered tool - user exists:', !!user)
            break
          
          case 'premium':
            allowed = !!(user && user.plan === 'premium')
            message = !user 
              ? 'This tool requires a premium account. Please sign in.' 
              : (user.plan !== 'premium' ? 'This tool requires a premium subscription. Please upgrade your account.' : '')
            break
          
          case 'upcoming':
            allowed = false
            message = 'This tool is coming soon!'
            break
          
          default:
            allowed = false
            message = 'Access restricted - unknown access level'
        }

        console.log('🎯 Final access decision:', { allowed, message })

        setAccessCheck({
          allowed,
          loading: false,
          error: message,
          tool: { ...tool, is_active: isToolActive }
        })

      } catch (error) {
        console.error('❌ Error checking access:', error)
        setAccessCheck({
          allowed: false,
          loading: false,
          error: 'Error checking access permissions. Please try again.',
          tool: null
        })
      }
    }

    checkAccess()
  }, [toolSlug, tools, toolsError, user, authLoading])

  if (authLoading || accessCheck.loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
        <span className="ml-2 text-gray-600">Checking access...</span>
      </div>
    )
  }

  if (!accessCheck.allowed) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="max-w-md w-full bg-white rounded-lg shadow-md p-6 text-center">
          <div className="text-6xl mb-4">🔒</div>
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Restricted</h2>
          <p className="text-gray-600 mb-4">
            {accessCheck.error || 'You do not have permission to access this tool.'}
          </p>
          
          {accessCheck.tool && (
            <div className="bg-gray-100 p-4 rounded-lg mb-4 text-left">
              <p className="text-sm font-medium">Tool Details from Frontend:</p>
              <p className="text-sm text-gray-600">Name: {accessCheck.tool.name}</p>
              <p className="text-sm text-gray-600">Access Level: {accessCheck.tool.access_level}</p>
              <p className="text-sm text-gray-600">Active: {accessCheck.tool.is_active ? 'Yes' : 'No'}</p>
              <p className="text-sm text-gray-600">Is Public: {accessCheck.tool.is_public ? 'Yes' : 'No'}</p>
              <p className="text-sm text-gray-600">Supports Guest: {accessCheck.tool.supports_guest_usage ? 'Yes' : 'No'}</p>
            </div>
          )}
          
          <div className="mt-6">
            <a href="/tools" className="text-blue-600 hover:text-blue-500 text-sm">
              ← Back to All Tools
            </a>
          </div>
        </div>
      </div>
    )
  }

  return children
}