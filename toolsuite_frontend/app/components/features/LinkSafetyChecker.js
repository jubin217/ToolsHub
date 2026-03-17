'use client'

import { useState } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/Button'
import { Input } from '@/components/ui/Input'
import { Card } from '@/components/ui/Card'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'

export const LinkSafetyChecker = () => {
  const { user } = useAuth()
  const [url, setUrl] = useState('')
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [history, setHistory] = useState([])

  const checkSafety = async (e) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setResult(null)

    try {
      console.log('🔄 Checking safety for URL:', url)
      
      const response = await fetch('/api/tools/link-safety/check', {  // Fixed endpoint
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ url }),
      })

      console.log('🔍 API response status:', response.status)

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || data.details || 'Safety check failed')
      }

      console.log('✅ Safety check result:', data)
      setResult(data)
      
      // Add to local history for logged-in users
      if (user) {
        setHistory(prev => [data, ...prev.slice(0, 9)])
      }

    } catch (err) {
      console.error('❌ Safety check error:', err)
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'safe': return 'text-green-600 bg-green-100'
      case 'suspicious': return 'text-yellow-600 bg-yellow-100'
      case 'malicious': return 'text-red-600 bg-red-100'
      default: return 'text-gray-600 bg-gray-100'
    }
  }

  const getStatusIcon = (status) => {
    switch (status) {
      case 'safe': return '🟢'
      case 'suspicious': return '🟡'
      case 'malicious': return '🔴'
      default: return '⚫'
    }
  }

  const getRiskLevel = (score) => {
    if (score >= 70) return 'High Risk'
    if (score >= 40) return 'Medium Risk'
    if (score >= 20) return 'Low Risk'
    return 'Very Low Risk'
  }

  

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Main Checker Card */}
      <Card className="p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          Link Safety Checker
        </h2>
        <p className="text-gray-600 mb-6">
          Check if a URL is safe to visit. We analyze multiple factors including SSL, 
          domain age, suspicious patterns, and more.
        </p>

        <form onSubmit={checkSafety} className="space-y-4">
          <div className="flex gap-4">
            <Input
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="Enter URL to check (e.g., https://example.com)"
              className="flex-1"
              required
            />
            <Button 
              type="submit" 
              disabled={loading || !url}
              className="whitespace-nowrap"
            >
              {loading ? <LoadingSpinner size="sm" /> : 'Check Safety'}
            </Button>
          </div>
        </form>

        {error && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-600 font-medium">Error</p>
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}
      </Card>

      {/* Results */}
      {result && (
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Safety Analysis Result</h3>
            <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(result.safety_status)}`}>
              {getStatusIcon(result.safety_status)} {result.safety_status.toUpperCase()}
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Basic Info */}
            <div className="space-y-4">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">URL Information</h4>
                <p className="text-sm text-gray-600 break-all">{result.url}</p>
                <p className="text-sm text-gray-500 mt-1">Domain: {result.analysis?.domain || 'Unknown'}</p>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 mb-2">Risk Assessment</h4>
                <div className="flex items-center gap-4">
                  <div className="flex-1">
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${
                          result.risk_score >= 70 ? 'bg-red-500' :
                          result.risk_score >= 40 ? 'bg-yellow-500' :
                          result.risk_score >= 20 ? 'bg-blue-500' : 'bg-green-500'
                        }`}
                        style={{ width: `${result.risk_score}%` }}
                      ></div>
                    </div>
                    <p className="text-sm text-gray-600 mt-1">
                      Risk Score: {result.risk_score}/100 - {getRiskLevel(result.risk_score)}
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Safety Details */}
            <div className="space-y-4">
              <h4 className="font-medium text-gray-900">Safety Details</h4>
              
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div className={`p-3 rounded-lg ${result.analysis?.has_ssl ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'}`}>
                  <div className="font-medium">SSL Certificate</div>
                  <div>{result.analysis?.has_ssl ? '✅ Secure (HTTPS)' : '❌ Not Secure'}</div>
                </div>
                
                <div className={`p-3 rounded-lg ${(result.analysis?.domain_age || 0) > 365 ? 'bg-green-50 text-green-700' : 'bg-yellow-50 text-yellow-700'}`}>
                  <div className="font-medium">Domain Age</div>
                  <div>
                    {result.analysis?.domain_age ? 
                      `${result.analysis.domain_age} days` : 'Unknown'
                    }
                  </div>
                </div>

                <div className={`p-3 rounded-lg ${result.analysis?.suspicious_tld ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
                  <div className="font-medium">Domain TLD</div>
                  <div>{result.analysis?.suspicious_tld ? '⚠️ Suspicious' : '✅ Normal'}</div>
                </div>

                <div className={`p-3 rounded-lg ${(result.analysis?.redirect_chain || 0) > 2 ? 'bg-yellow-50 text-yellow-700' : 'bg-green-50 text-green-700'}`}>
                  <div className="font-medium">Redirects</div>
                  <div>{result.analysis?.redirect_chain || 0} redirects</div>
                </div>
              </div>
            </div>
          </div>

          {/* Warnings */}
          {result.analysis?.warnings && result.analysis.warnings.length > 0 && (
            <div className="mt-6 p-4 bg-yellow-50 border border-yellow-200 rounded-lg">
              <h4 className="font-medium text-yellow-800 mb-2">⚠️ Warnings</h4>
              <ul className="text-sm text-yellow-700 list-disc list-inside">
                {result.analysis.warnings.map((warning, index) => (
                  <li key={index}>{warning}</li>
                ))}
              </ul>
            </div>
          )}

          {/* Suspicious Keywords */}
          {result.analysis?.suspicious_keywords && result.analysis.suspicious_keywords.length > 0 && (
            <div className="mt-4 p-4 bg-orange-50 border border-orange-200 rounded-lg">
              <h4 className="font-medium text-orange-800 mb-2">🔍 Suspicious Keywords Found</h4>
              <div className="flex flex-wrap gap-2">
                {result.analysis.suspicious_keywords.map((keyword, index) => (
                  <span key={index} className="bg-orange-100 text-orange-800 px-2 py-1 rounded text-xs">
                    {keyword}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* Recommendations */}
          {result.analysis?.recommendations && result.analysis.recommendations.length > 0 && (
            <div className="mt-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <h4 className="font-medium text-blue-800 mb-2">💡 Recommendations</h4>
              <ul className="text-sm text-blue-700 list-disc list-inside">
                {result.analysis.recommendations.map((rec, index) => (
                  <li key={index}>{rec}</li>
                ))}
              </ul>
            </div>
          )}
        </Card>
      )}

      {/* History for logged-in users */}
      {user && history.length > 0 && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Recent Checks</h3>
          <div className="space-y-2">
            {history.map((item, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{item.url}</p>
                  <p className="text-xs text-gray-500">
                    Risk: {item.risk_score}/100 - {getRiskLevel(item.risk_score)}
                  </p>
                </div>
                <span className={`px-2 py-1 rounded text-xs font-medium ${getStatusColor(item.safety_status)}`}>
                  {item.safety_status}
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}