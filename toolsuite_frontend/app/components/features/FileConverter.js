'use client'

import { useState, useRef } from 'react'
import { useAuth } from '@/contexts/AuthContext'
import { Button } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { LoadingSpinner } from '@/components/ui/LoadingSpinner'

export const FileConverter = () => {
  const { user } = useAuth()
  const fileInputRef = useRef(null)
  const [selectedFile, setSelectedFile] = useState(null)
  const [targetFormat, setTargetFormat] = useState('')
  const [loading, setLoading] = useState(false)
  const [conversionResult, setConversionResult] = useState(null)
  const [error, setError] = useState('')
  const [supportedFormats, setSupportedFormats] = useState(null)
  const [history, setHistory] = useState([])

  // Load supported formats on component mount
  useState(() => {
    const loadSupportedFormats = async () => {
      try {
        const response = await fetch('/api/tools/file-converter/formats/')
        if (response.ok) {
          const data = await response.json()
          setSupportedFormats(data)
        }
      } catch (err) {
        console.error('Failed to load supported formats:', err)
      }
    }
    loadSupportedFormats()
  }, [])

  const handleFileSelect = (event) => {
    const file = event.target.files[0]
    if (file) {
      setSelectedFile(file)
      setError('')
      setConversionResult(null)
      
      // Auto-detect format and set possible target formats
      const fileExtension = file.name.split('.').pop().toLowerCase()
      setTargetFormat('')
    }
  }

  const handleConvert = async (e) => {
    e.preventDefault()
    if (!selectedFile || !targetFormat) {
      setError('Please select a file and target format')
      return
    }

    setLoading(true)
    setError('')
    setConversionResult(null)

    try {
      const formData = new FormData()
      formData.append('file', selectedFile)
      formData.append('target_format', targetFormat)

      const response = await fetch('/api/tools/file-converter/convert/', {
        method: 'POST',
        body: formData,
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || 'Conversion failed')
      }

      setConversionResult(data)
      
      // Add to local history for logged-in users
      if (user) {
        setHistory(prev => [data, ...prev.slice(0, 9)])
      }

    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const handleDownload = async () => {
    if (!conversionResult) return

    try {
      const response = await fetch(`/api/tools/file-converter/download/${conversionResult.id}/`)
      if (response.ok) {
        const blob = await response.blob()
        const url = window.URL.createObjectURL(blob)
        const a = document.createElement('a')
        a.href = url
        a.download = conversionResult.converted_filename
        document.body.appendChild(a)
        a.click()
        window.URL.revokeObjectURL(url)
        document.body.removeChild(a)
      } else {
        throw new Error('Download failed')
      }
    } catch (err) {
      setError('Failed to download file')
    }
  }

  const handleDrop = (e) => {
    e.preventDefault()
    const file = e.dataTransfer.files[0]
    if (file) {
      setSelectedFile(file)
    }
  }

  const handleDragOver = (e) => {
    e.preventDefault()
  }

  const getFormatCategory = (format) => {
    if (!supportedFormats) return 'unknown'
    
    for (const [category, info] of Object.entries(supportedFormats.categories)) {
      if (info.formats.includes(format.toLowerCase())) {
        return category
      }
    }
    return 'unknown'
  }

  const getAvailableTargetFormats = () => {
    if (!selectedFile || !supportedFormats) return []
    
    const fileExtension = selectedFile.name.split('.').pop().toLowerCase()
    const available = []
    
    supportedFormats.conversions.forEach(conv => {
      if (conv.from === fileExtension && conv.from !== conv.to) {
        available.push(conv.to)
      }
    })
    
    return [...new Set(available)] // Remove duplicates
  }

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes'
    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
  }

  const availableTargets = getAvailableTargetFormats()

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Main Converter Card */}
      <Card className="p-6">
        <h2 className="text-2xl font-bold text-gray-900 mb-2">
          File Format Converter
        </h2>
        <p className="text-gray-600 mb-6">
          Convert files between different formats. Supports documents, images, and PDFs.
        </p>

        <form onSubmit={handleConvert} className="space-y-6">
          {/* File Upload Area */}
          <div
            onDrop={handleDrop}
            onDragOver={handleDragOver}
            className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors"
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileSelect}
              className="hidden"
              accept="*/*"
            />
            
            {!selectedFile ? (
              <div>
                <div className="text-4xl mb-4">📁</div>
                <p className="text-gray-600 mb-2">
                  Drag and drop a file here, or click to browse
                </p>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => fileInputRef.current?.click()}
                >
                  Choose File
                </Button>
                <p className="text-sm text-gray-500 mt-2">
                  Maximum file size: {supportedFormats ? formatFileSize(supportedFormats.max_file_size) : '50MB'}
                </p>
              </div>
            ) : (
              <div className="text-center">
                <div className="text-3xl mb-2">✅</div>
                <p className="font-medium text-gray-900">{selectedFile.name}</p>
                <p className="text-sm text-gray-600">
                  {formatFileSize(selectedFile.size)} • {selectedFile.name.split('.').pop().toUpperCase()}
                </p>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedFile(null)}
                  className="mt-2"
                >
                  Change File
                </Button>
              </div>
            )}
          </div>

          {/* Format Selection */}
          {selectedFile && (
            <div className="space-y-4">
              <h3 className="font-medium text-gray-900">Convert to:</h3>
              
              {availableTargets.length > 0 ? (
                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3">
                  {availableTargets.map(format => (
                    <button
                      key={format}
                      type="button"
                      onClick={() => setTargetFormat(format)}
                      className={`p-3 border rounded-lg text-center transition-colors ${
                        targetFormat === format
                          ? 'border-blue-500 bg-blue-50 text-blue-700'
                          : 'border-gray-300 hover:border-gray-400'
                      }`}
                    >
                      <div className="font-medium uppercase">{format}</div>
                      <div className="text-xs text-gray-500 capitalize">
                        {getFormatCategory(format)}
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-yellow-600 bg-yellow-50 p-3 rounded-lg">
                  No conversion options available for this file type.
                </p>
              )}
            </div>
          )}

          {/* Convert Button */}
          {selectedFile && targetFormat && (
            <Button
              type="submit"
              disabled={loading}
              className="w-full"
            >
              {loading ? (
                <>
                  <LoadingSpinner size="sm" />
                  <span className="ml-2">Converting...</span>
                </>
              ) : (
                `Convert to ${targetFormat.toUpperCase()}`
              )}
            </Button>
          )}
        </form>

        {error && (
          <div className="mt-4 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-600 font-medium">Error</p>
            <p className="text-red-600 text-sm">{error}</p>
          </div>
        )}
      </Card>

      {/* Conversion Result */}
      {conversionResult && (
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold">Conversion Complete</h3>
            <span className="px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm font-medium">
              ✅ Success
            </span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Original File</h4>
                <p className="text-sm text-gray-600">{conversionResult.original_filename}</p>
                <p className="text-sm text-gray-500">
                  {formatFileSize(conversionResult.file_size)} • {conversionResult.original_format.toUpperCase()}
                </p>
              </div>

              <div>
                <h4 className="font-medium text-gray-900 mb-2">Converted File</h4>
                <p className="text-sm text-gray-600">{conversionResult.converted_filename}</p>
                <p className="text-sm text-gray-500">
                  {conversionResult.target_format.toUpperCase()}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <h4 className="font-medium text-gray-900 mb-2">Conversion Details</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <div className="font-medium">Time</div>
                    <div>{conversionResult.conversion_time?.toFixed(2)}s</div>
                  </div>
                  <div className="bg-gray-50 p-3 rounded-lg">
                    <div className="font-medium">Format</div>
                    <div>{conversionResult.original_format} → {conversionResult.target_format}</div>
                  </div>
                </div>
              </div>

              <Button
                onClick={handleDownload}
                className="w-full bg-green-600 hover:bg-green-700"
              >
                📥 Download Converted File
              </Button>
            </div>
          </div>
        </Card>
      )}

      {/* Supported Formats Info */}
      {supportedFormats && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Supported Formats</h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {Object.entries(supportedFormats.categories).map(([key, category]) => (
              <div key={key} className="bg-gray-50 p-4 rounded-lg">
                <div className="flex items-center mb-2">
                  <span className="text-xl mr-2">{category.icon}</span>
                  <h4 className="font-medium">{category.name}</h4>
                </div>
                <div className="flex flex-wrap gap-1">
                  {category.formats.map(format => (
                    <span
                      key={format}
                      className="bg-white px-2 py-1 rounded text-xs border"
                    >
                      {format}
                    </span>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* History for logged-in users */}
      {user && history.length > 0 && (
        <Card className="p-6">
          <h3 className="text-lg font-semibold mb-4">Recent Conversions</h3>
          <div className="space-y-2">
            {history.map((item, index) => (
              <div key={index} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900 truncate">{item.original_filename}</p>
                  <p className="text-xs text-gray-500">
                    {item.original_format} → {item.target_format} • {formatFileSize(item.file_size)}
                  </p>
                </div>
                <span className="text-xs text-gray-500">
                  {item.conversion_time?.toFixed(1)}s
                </span>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  )
}